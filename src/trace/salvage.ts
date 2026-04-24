import { createHash } from "node:crypto";
import { z } from "zod";
import type { Plan } from "../types.js";
import type { Batch, ProductionTrace } from "./model.js";

const settings = z.strictObject({
  copies: z.number().int().min(1).max(1_000_000),
  bins: z.array(z.string().min(1)).min(1).optional(),
  finished: z
    .strictObject({
      oldCover: z.string().min(1),
      newCover: z.string().min(1),
      oldBinding: z.string().min(1),
      newBinding: z.string().min(1),
    })
    .optional(),
  cartons: z.enum(["exclude", "whole", "open"]).default("exclude"),
  cartonSearchLimit: z.number().int().min(1).max(50_000_000).default(5_000_000),
});
const digest = (v: unknown) => createHash("sha256").update(JSON.stringify(v)).digest("hex");
function identities(p: Plan) {
  const duplex = new Map(p.sheets.map((s) => [s.id, s.printHash])),
    front = new Map(p.sheets.map((s) => [s.id, s.frontHash]));
  const signature = new Map(
    p.signatures.map((s) => [
      String(s.number),
      digest([p.trim, s.stock, s.sheetIds.map((id) => duplex.get(id))]),
    ])
  );
  return { duplex, front, signature, book: digest([...signature.values()]) };
}
interface Stock {
  batch: Batch;
  remaining: number;
}
export interface SalvagePick {
  batch: string;
  from: string;
  to: string;
  quantity: number;
  bin: string;
  action: "use-carton" | "open-carton" | "use-book" | "use-signature" | "use-duplex" | "back-only";
}
function wholeCartons(stock: Stock[], need: number, maxStates: number) {
  const groups = new Map<number, Stock[]>();
  for (const s of stock) {
    if (s.remaining > need) continue;
    const g = groups.get(s.remaining) ?? [];
    g.push(s);
    groups.set(s.remaining, g);
  }
  if (groups.size * need > maxStates)
    throw new Error("Whole-carton matching exceeds cartonSearchLimit");
  const previous = new Int32Array(need + 1).fill(-1),
    take = new Int32Array(need + 1);
  previous[0] = 0;
  // Traverse residue classes for each carton size. A new reachable amount can
  // borrow only as many equal-sized cartons as physically exist in this pool.
  for (const [size, available] of [...groups].sort((a, b) => b[0] - a[0])) {
    for (let offset = 0; offset < size && offset <= need; offset++) {
      let left = 0;
      for (let n = offset; n <= need; n += size) {
        if (previous[n] >= 0) {
          left = available.length;
          continue;
        }
        if (left === 0) continue;
        previous[n] = n - size;
        take[n] = size;
        left--;
      }
    }
    if (previous[need] >= 0) break;
  }
  let n = need;
  while (previous[n] < 0) n--;
  const bySize = new Map<number, number>();
  while (n) {
    const s = take[n];
    bySize.set(s, (bySize.get(s) ?? 0) + 1);
    n = previous[n];
  }
  return [...bySize].flatMap(([size, count]) => groups.get(size)!.slice(0, count));
}
function fillParts(
  stock: Stock[],
  needs: Map<string, number>,
  before: Map<string, string>,
  after: Map<string, string>,
  pick: (s: Stock, to: string, n: number) => void
) {
  const same = new Map<string, Stock[]>(),
    similar = new Map<string, Stock[]>();
  for (const s of stock) {
    const id = s.batch.part,
      key = before.get(id)!;
    const local = same.get(id) ?? [];
    local.push(s);
    same.set(id, local);
    const pool = similar.get(key) ?? [];
    pool.push(s);
    similar.set(key, pool);
  }
  function draw(s: Stock, part: string) {
