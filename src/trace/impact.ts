import { z } from "zod";
import { stockroomId } from "../inventory/schema.js";
import type { ProductionTrace, Batch } from "./model.js";
const query = z.strictObject({
  lots: z.array(stockroomId).default([]),
  batches: z.array(stockroomId).default([]),
  includeReturnedLots: z.boolean().default(true),
});
function index(rows: { parent: string; child: string }[], direction: "up" | "down") {
  const m = new Map<string, string[]>();
  for (const row of rows) {
    const key = direction === "down" ? row.parent : row.child,
      value = direction === "down" ? row.child : row.parent;
    const list = m.get(key) ?? [];
    list.push(value);
    m.set(key, list);
  }
  return m;
}
function reach(seeds: Iterable<string>, graph: Map<string, string[]>) {
  const visited = new Set(seeds);
  for (const id of visited) for (const next of graph.get(id) ?? []) visited.add(next);
  return visited;
}
export function shipmentPedigree(t: ProductionTrace, tag: string) {
  const carton = t.batches.find((b) => b.tag === tag);
  if (!carton) throw new Error("Unknown trace carton " + tag);
  const related = reach([carton.id], index(t.links, "up"));
  const batches = t.batches.filter((b) => related.has(b.id));
  const origins = index(
    t.stockLots.flatMap((l) => (l.origin ? [{ parent: l.origin, child: l.id }] : [])),
    "up"
  );
  const inputs = batches.flatMap((b) => (b.stockLot ? [b.stockLot] : []));
  const lots = [...reach(inputs, origins)].sort();
  return {
    tag,
    carton: carton.id,
    copies: carton.produced,
    destination: carton.shippedTo,
    delivery: carton.delivery,
    lots,
    batches,
    links: t.links.filter((l) => related.has(l.child)),
  };
}
export function recallImpact(t: ProductionTrace, input: unknown) {
  const s = query.parse(input);
  if (!s.lots.length && !s.batches.length) throw new Error("Recall requires a lot or batch");
  const byId = new Map(t.batches.map((b) => [b.id, b])),
    lotIds = new Set(t.stockLots.map((l) => l.id));
  for (const id of s.lots) if (!lotIds.has(id)) throw new Error("Unknown recall lot " + id);
  for (const id of s.batches) if (!byId.has(id)) throw new Error("Unknown recall batch " + id);
  const lotGraph = index(
    t.stockLots.flatMap((l) => (l.origin ? [{ parent: l.origin, child: l.id }] : [])),
    "down"
  );
  const lots = s.includeReturnedLots ? reach(s.lots, lotGraph) : new Set(s.lots);
  const seeds = new Set(s.batches);
  for (const b of t.batches) if (b.stockLot && lots.has(b.stockLot)) seeds.add(b.id);
  const impacted = reach(seeds, index(t.links, "down"));
  const affected = t.batches.filter((b) => impacted.has(b.id));
  const delivery = new Map<
    string,
    { destination: string; delivery: string; copies: number; tags: string[] }
  >();
  for (const b of affected) {
    if (!b.shippedTo || !b.delivery) continue;
    const key = JSON.stringify([b.shippedTo, b.delivery]);
    const target = delivery.get(key) ?? {
      destination: b.shippedTo,
      delivery: b.delivery,
      copies: 0,
      tags: [],
    };
    target.copies += b.produced;
    target.tags.push(b.tag!);
    delivery.set(key, target);
  }
  const stack = (b: Batch) => ({
    batch: b.id,
    bin: b.bin,
    stage: b.stage,
    part: b.part,
    available: b.available,
    held: b.held,
  });
  const affectedStock = affected.filter((b) => b.available).map(stack);
  return {
    fingerprint: t.fingerprint,
    order: t.order,
    asOf: t.asOf,
    stockLots: [...lots].sort(),
    affectedBatches: affected.map((b) => b.id),
    stock: affectedStock,
    deliveries: [...delivery.values()],
    shippedCopies: [...delivery.values()].reduce((n, d) => n + d.copies, 0),
  };
}
