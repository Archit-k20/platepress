import { createHash } from "node:crypto";
import { z } from "zod";
import { stockroomId } from "../inventory/schema.js";
import { buildPallets } from "./pallet.js";

export type PalletRun = ReturnType<typeof buildPallets>;
export interface TaggedParcel {
  tag: string;
  serial: number;
  pallet: number;
  carton: string;
  copies: number;
  grams: number;
}
export function packageList(run: PalletRun) {
  // Bind scan codes to the complete load, including changes to copies per carton
  // and placement. The compact prefix is for printed internal dispatch labels.
  const rows = run.pallets
    .flatMap((p) =>
      p.columns.flatMap((c) =>
        c.layers.map((l, i) => ({
          serial: l.serial,
          pallet: p.number,
          cell: c.cell,
          layer: i + 1,
          carton: l.carton,
          copies: l.copies,
          grams: l.grossGrams,
        }))
      )
    )
    .sort((a, b) => a.serial - b.serial);
  const fingerprint = createHash("sha256")
    .update(JSON.stringify([run.shipment, run.deck, rows]))
    .digest("hex");
  const parcels: TaggedParcel[] = rows.map((r) => {
    const value =
      fingerprint.slice(0, 12).toUpperCase() + "-" + r.serial.toString(36).toUpperCase();
    let checksum = 0;
    for (const c of value) checksum = (checksum * 31 + c.charCodeAt(0)) % 97;
    return {
      tag: "FP-" + value + "-" + String(checksum).padStart(2, "0"),
      serial: r.serial,
      pallet: r.pallet,
      carton: r.carton,
      copies: r.copies,
      grams: r.grams,
    };
  });
  return { shipment: run.shipment, fingerprint, parcels };
}
const assignment = z.strictObject({
  stops: z
    .array(
      z.strictObject({
        id: stockroomId,
        required: z.number().int().min(1).max(100000),
        cartons: z.array(stockroomId).min(1).optional(),
      })
    )
    .min(1)
    .max(128),
  searchLimit: z.number().int().min(1).max(5_000_000).default(200000),
});
interface Pool {
  carton: string;
  copies: number;
  parcels: TaggedParcel[];
}
export function splitDelivery(run: PalletRun, input: unknown) {
  const s = assignment.parse(input),
    manifest = packageList(run);
  const total = s.stops.reduce((n, v) => n + v.required, 0);
  if (total !== run.copies) throw new Error("Stop requests must account for all packed copies");
  if (new Set(s.stops.map((v) => v.id)).size !== s.stops.length)
    throw new Error("Duplicate delivery stop");
  const byKind = new Map<string, Pool>();
  for (const p of manifest.parcels) {
    const key = JSON.stringify([p.carton, p.copies]);
    const g = byKind.get(key) ?? { carton: p.carton, copies: p.copies, parcels: [] };
    g.parcels.push(p);
    byKind.set(key, g);
  }
  const pools = [...byKind.values()].sort(
    (a, b) => b.copies - a.copies || (a.carton < b.carton ? -1 : 1)
  );
  const remaining = pools.map((p) => p.parcels.length);
  const choices = s.stops.map((d) =>
    pools
      .map((p, index) => ({ p, index }))
      .filter((v) => !d.cartons || d.cartons.includes(v.p.carton))
      .map((v) => v.index)
  );
  const order = s.stops
