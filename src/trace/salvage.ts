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
    const n = Math.min(s.remaining, needs.get(part)!);
    if (n) {
      pick(s, part, n);
      needs.set(part, needs.get(part)! - n);
    }
  }
  for (const part of needs.keys())
    if (before.get(part) === after.get(part)) for (const s of same.get(part) ?? []) draw(s, part);
  const cursors = new Map<string, number>();
  for (const part of needs.keys()) {
    const key = after.get(part)!,
      pool = similar.get(key) ?? [];
    let i = cursors.get(key) ?? 0;
    while (needs.get(part)! && i < pool.length) {
      draw(pool[i], part);
      if (!pool[i].remaining) i++;
    }
    cursors.set(key, i);
  }
}
export function salvageStacks(before: Plan, after: Plan, trace: ProductionTrace, input: unknown) {
  const s = settings.parse(input);
  if (before.jobId !== after.jobId || before.fingerprint !== trace.fingerprint)
    throw new Error("Stack recovery requires the matching old traveler and revised job");
  const bins = s.bins ? new Set(s.bins) : null;
  const oldIds = identities(before),
    newIds = identities(after);
  const eligible = trace.batches.filter(
    (b) => b.available > 0 && !b.held && (!bins || bins.has(b.bin))
  );
  const inventory = eligible.map((batch) => ({ batch, remaining: batch.available }));
  const picks: SalvagePick[] = [];
  const pick = (a: Stock, to: string, quantity: number, action: SalvagePick["action"]) => {
    a.remaining -= quantity;
    picks.push({ batch: a.batch.id, from: a.batch.part, to, bin: a.batch.bin, quantity, action });
  };
  const get = (stage: Batch["stage"]) => inventory.filter((i) => i.batch.stage === stage);
  let books = s.copies;
  const identical =
    oldIds.book === newIds.book &&
    !!s.finished &&
    s.finished.oldCover === s.finished.newCover &&
    s.finished.oldBinding === s.finished.newBinding;
  if (identical) {
    if (s.cartons === "whole") {
      for (const c of wholeCartons(get("package"), books, s.cartonSearchLimit)) {
        const n = c.remaining;
        pick(c, after.jobId, n, "use-carton");
        books -= n;
      }
    }
    for (const stock of get("book")) {
      const n = Math.min(books, stock.remaining);
      if (n) pick(stock, after.jobId, n, "use-book");
      books -= n;
    }
    if (s.cartons === "open") {
      for (const stock of get("package")) {
        const n = Math.min(books, stock.remaining);
        if (n) pick(stock, after.jobId, n, n === stock.remaining ? "use-carton" : "open-carton");
        books -= n;
      }
    }
  }
  const neededSigs = new Map(after.signatures.map((sig) => [String(sig.number), books]));
  fillParts(get("signature"), neededSigs, oldIds.signature, newIds.signature, (a, to, n) =>
    pick(a, to, n, "use-signature")
  );
  const neededForms = new Map(
    after.sheets.map((f) => [f.id, neededSigs.get(String(f.signature))!])
  );
  fillParts(get("duplex"), neededForms, oldIds.duplex, newIds.duplex, (a, to, n) =>
    pick(a, to, n, "use-duplex")
  );
  fillParts(get("front"), neededForms, oldIds.front, newIds.front, (a, to, n) =>
    pick(a, to, n, "back-only")
  );
  return {
    from: before.fingerprint,
    to: after.fingerprint,
    order: trace.order,
    copies: s.copies,
    bind: books,
    gather: [...neededSigs]
      .filter(([, quantity]) => quantity)
      .map(([signature, quantity]) => ({ signature: Number(signature), quantity })),
    printBoth: [...neededForms]
      .filter(([, quantity]) => quantity)
      .map(([sheet, quantity]) => ({ sheet, quantity })),
    picks,
    remaining: inventory
      .filter((a) => a.remaining)
      .map((a) => ({
        batch: a.batch.id,
        stage: a.batch.stage,
        bin: a.batch.bin,
        quantity: a.remaining,
      })),
    held: trace.batches
      .filter((b) => b.held && b.available)
      .map((b) => ({ batch: b.id, bin: b.bin, quantity: b.available })),
  };
}
