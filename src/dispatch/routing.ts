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
    .map((d, index) => ({ index, choices: choices[index].length, required: d.required }))
    .sort((a, b) => a.choices - b.choices || a.required - b.required || a.index - b.index);
  const selected = s.stops.map(() => new Map<number, number>());
  let visited = 0,
    limited = false;
  // Use explicit frames since a large number of carton variants can exceed the
  // JavaScript call stack. A frame owns and rolls back its current take count.
  interface Frame {
    stop: number;
    kind: number;
    need: number;
    pool: number;
    next: number;
    floor: number;
    taken: number;
  }
  const stack: Frame[] = [];
  function push(stop: number, kind: number, need: number) {
    const idx = order[stop].index,
      pool = choices[idx][kind];
    let later = 0;
    for (let i = kind + 1; i < choices[idx].length; i++) {
      const g = choices[idx][i];
      later += remaining[g] * pools[g].copies;
    }
    if (pool === undefined) return false;
    const size = pools[pool].copies,
      upper = Math.min(remaining[pool], Math.floor(need / size));
    const floor = Math.max(0, Math.ceil((need - later) / size));
    if (upper < floor) return false;
    stack.push({ stop, kind, need, pool, next: upper, floor, taken: 0 });
    return true;
  }
  push(0, 0, order[0].required);
  let solved = false;
  while (stack.length) {
    const f = stack.at(-1)!,
      i = order[f.stop].index;
    if (f.taken) {
      remaining[f.pool] += f.taken;
      selected[i].delete(f.pool);
      f.taken = 0;
    }
    if (f.next < f.floor) {
      stack.pop();
      continue;
    }
    if (visited >= s.searchLimit) {
      limited = true;
      break;
    }
    visited++;
    const n = f.next--;
    f.taken = n;
    if (n) {
      remaining[f.pool] -= n;
      selected[i].set(f.pool, n);
    }
    const needed = f.need - n * pools[f.pool].copies;
    if (needed === 0) {
      if (f.stop + 1 === order.length) {
        solved = true;
        break;
      }
      push(f.stop + 1, 0, order[f.stop + 1].required);
    } else if (f.kind + 1 < choices[i].length) push(f.stop, f.kind + 1, needed);
  }
  const cursors = pools.map(() => 0);
  const stops = solved
    ? s.stops.map((d, i) => {
        const tags: TaggedParcel[] = [];
        for (const [g, n] of selected[i]) {
          const first = cursors[g];
          cursors[g] += n;
          for (const p of pools[g].parcels.slice(first, first + n)) tags.push(p);
        }
        return {
          stop: d.id,
          copies: d.required,
          packages: tags.length,
          tags: tags.map((p) => p.tag).sort(),
        };
      })
    : [];
  return {
    shipment: run.shipment,
    fingerprint: manifest.fingerprint,
    status: solved ? ("assigned" as const) : limited ? ("limit" as const) : ("infeasible" as const),
    visited,
    stops,
  };
}
