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
  for (const lot of m.lots) {
    const group = byCarton.get(lot.carton) ?? [];
    group.push(lot);
    byCarton.set(lot.carton, group);
  }
  let serial = 0;
  for (const id of [...byCarton.keys()].sort()) {
    const c = cartons.get(id)!,
      lim = limits.get(id);
    if (!lim) throw new Error("No stacking constraint for carton " + id);
    const pat = flatPattern(
      p.deck.width - p.edgeInset * 2,
      p.deck.depth - p.edgeInset * 2,
      c.outside.width,
      c.outside.depth,
      lim.rotate,
      p.gap
    );
    const layers = Math.min(
      lim.maxLayers,
      Math.floor(
        (p.maxLoadedHeight - p.deck.height + p.interlayer) / (c.outside.height + p.interlayer)
      )
    );
    if (!pat.columns || layers < 1)
      throw new Error("Carton cannot fit pallet deck or height: " + id);
    const lots = byCarton.get(id)!.sort((a, b) => b.grossGrams - a.grossGrams);
    let record: PalletRecord | null = null,
      heap = new ColumnHeap();
    for (const lot of lots) {
      if (lot.grossGrams + p.tareGrams > p.maxGrossGrams)
        throw new Error("One carton exceeds pallet weight limit: " + id);
      for (let n = 0; n < lot.packages; n++) {
        const top = heap.peek();
        if (
          !record ||
          record.grossGrams + lot.grossGrams > p.maxGrossGrams ||
          (record.columns.length === pat.columns &&
            (!top || top.above + lot.grossGrams > lim.maxAboveGrams))
        ) {
          record = {
            number: records.length + 1,
            carton: id,
            grossGrams: p.tareGrams,
            loadedHeight: p.deck.height,
            copies: 0,
            packages: 0,
            pattern: pat,
            columns: [],
          };
          records.push(record);
          heap = new ColumnHeap();
        }
        let col: Column;
        if (record.columns.length < pat.columns) {
          col = { cell: record.columns.length, mass: 0, above: 0, layers: [] };
          record.columns.push(col);
        } else {
          col = heap.take();
          col.above += lot.grossGrams;
        }
        col.mass += lot.grossGrams;
        col.layers.push({
          serial: ++serial,
          carton: id,
          copies: lot.copies,
          grossGrams: lot.grossGrams,
        });
        record.copies += lot.copies;
        record.packages++;
        record.grossGrams += lot.grossGrams;
        const h =
          p.deck.height +
          col.layers.length * c.outside.height +
          (col.layers.length - 1) * p.interlayer;
        record.loadedHeight = Math.max(record.loadedHeight, h);
        if (col.layers.length < layers) heap.add(col);
      }
    }
  }
  return {
    shipment: s.id,
    deck: p.id,
    missingCopies: m.missing,
    packages: m.packages,
    copies: m.copies,
    pallets: records.map((r) => {
      const c = cartons.get(r.carton)!;
      return {
        ...r,
        columns: r.columns.map((col) => {
          const box = stackCell(r.pattern, c.outside.width, c.outside.depth, col.cell);
          return { ...col, box: { ...box, x: box.x + p.edgeInset, y: box.y + p.edgeInset } };
        }),
      };
    }),
  };
}
