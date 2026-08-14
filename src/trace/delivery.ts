import { createHash } from "node:crypto";
import { z } from "zod";
import { buildPallets } from "../dispatch/pallet.js";
import { transitDesk } from "../dispatch/transit.js";
import { instant, stockroomId } from "../inventory/schema.js";
import type { Plan } from "../types.js";
import { productionTrace } from "./replay.js";
import { traceJournal, type ProductionEvent } from "./model.js";

const evidence = z.strictObject({
  order: stockroomId,
  fingerprint: z.string(),
  asOf: instant,
  shipment: z.unknown(),
  contents: z.unknown(),
  deck: z.unknown(),
  route: z.unknown(),
  completeOrder: z.boolean().default(false),
});
export interface CartonDifference {
  tag: string;
  code:
    | "missing-traveler"
    | "quantity"
    | "held"
    | "withdrawn"
    | "destination"
    | "receipt"
    | "unconfirmed"
    | "missing-dispatch";
  detail: string;
}
export function deliveryReconciliation(
  plan: Plan,
  stockLedger: unknown,
  traveler: unknown,
  input: unknown
) {
  const spec = evidence.parse(input),
    journal = traceJournal.parse(traveler);
  if (spec.order !== journal.order || plan.fingerprint !== spec.fingerprint)
    throw new Error("Delivery evidence identifies another production order or revision");
  const physical = productionTrace(plan, stockLedger, journal, spec.asOf);
  const load = buildPallets(spec.shipment, spec.contents, spec.deck);
  const dispatch = transitDesk(load, spec.route, spec.asOf);
  const cartons = new Map(
    physical.batches.filter((b) => b.stage === "package").map((b) => [b.tag!, b])
  );
  const inLoad = new Set<string>(),
    matched: string[] = [],
    inTransit: string[] = [],
    issues: CartonDifference[] = [];
  const proposed = new Map<string, { destination: string; receipt: string; tags: string[] }>();
  for (const p of dispatch.parcels) {
    inLoad.add(p.tag);
    const b = cartons.get(p.tag);
    if (!b) {
      issues.push({
        tag: p.tag,
        code: "missing-traveler",
        detail: "Carton has no production packing entry",
      });
      continue;
    }
    if (b.produced !== p.copies) {
      issues.push({
        tag: p.tag,
        code: "quantity",
        detail: "Packed " + b.produced + " books, declared " + p.copies,
      });
      continue;
    }
    if (p.state !== "delivered") {
      if (b.shippedTo)
        issues.push({
