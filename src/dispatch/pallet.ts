import { z } from "zod";
import { stockroomId } from "../inventory/schema.js";
import { shipment, volume } from "./model.js";
import { weighManifest } from "./parcels.js";
import { flatPattern, stackCell, type LayerPattern } from "./pattern.js";
const count = z.number().int().min(0).max(100_000_000);
const settings = z.strictObject({
  id: stockroomId,
  deck: volume,
  tareGrams: count,
  maxGrossGrams: count.min(1),
  maxLoadedHeight: count.min(1),
  edgeInset: count.default(0),
  gap: count.default(0),
  interlayer: count.default(0),
  constraints: z
    .array(
      z.strictObject({
        carton: stockroomId,
        maxLayers: count.min(1),
        maxAboveGrams: count,
        rotate: z.boolean().default(true),
      })
    )
    .min(1),
});
interface Parcel {
  serial: number;
  carton: string;
  copies: number;
  grossGrams: number;
}
interface Column {
  cell: number;
  mass: number;
  above: number;
  layers: Parcel[];
}
interface PalletRecord {
  number: number;
  carton: string;
  grossGrams: number;
  loadedHeight: number;
  copies: number;
  packages: number;
  pattern: LayerPattern;
  columns: Column[];
}
class ColumnHeap {
  private data: Column[] = [];
  private prefer(a: Column, b: Column) {
    return (
      a.above < b.above ||
      (a.above === b.above &&
        (a.layers.length < b.layers.length ||
          (a.layers.length === b.layers.length && a.cell < b.cell)))
    );
  }
  peek() {
    return this.data[0];
  }
  add(c: Column) {
    let i = this.data.length;
    this.data.push(c);
    while (i) {
      const parent = (i - 1) >> 1;
      if (!this.prefer(c, this.data[parent])) break;
      this.data[i] = this.data[parent];
      i = parent;
    }
    this.data[i] = c;
  }
  take() {
    const root = this.data[0],
      tail = this.data.pop()!;
    if (this.data.length) {
      let i = 0;
      for (;;) {
        const a = 2 * i + 1,
          b = a + 1;
        if (a >= this.data.length) break;
        const next = b < this.data.length && this.prefer(this.data[b], this.data[a]) ? b : a;
        if (!this.prefer(this.data[next], tail)) break;
        this.data[i] = this.data[next];
        i = next;
      }
      this.data[i] = tail;
    }
    return root;
  }
}
export function buildPallets(input: unknown, manifest: unknown, palletInput: unknown) {
  const s = shipment.parse(input),
    m = weighManifest(s, manifest),
    p = settings.parse(palletInput);
  const limits = new Map(p.constraints.map((c) => [c.carton, c]));
  if (limits.size !== p.constraints.length) throw new Error("Repeated pallet stacking constraint");
  const cartons = new Map(s.cartons.map((c) => [c.id, c]));
  const records: PalletRecord[] = [];
  const byCarton = new Map<string, typeof m.lots>();
