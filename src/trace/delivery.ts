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
          tag: p.tag,
          code: "unconfirmed",
          detail: "Traveler delivery has no corresponding receipt in the dispatch journal",
        });
      else if (p.state === "loaded" || p.state === "refused") inTransit.push(p.tag);
      continue;
    }
    if (b.shippedTo) {
      if (b.shippedTo !== p.destination)
        issues.push({
          tag: p.tag,
          code: "destination",
          detail: "Traveler and dispatch name different recipients",
        });
      else if (b.delivery !== p.receipt)
        issues.push({
          tag: p.tag,
          code: "receipt",
          detail: "Traveler and dispatch name different delivery receipts",
        });
      else matched.push(p.tag);
      continue;
    }
    if (b.held) {
      issues.push({
        tag: p.tag,
        code: "held",
        detail: "Receipt exists for a carton held by inspection",
      });
      continue;
    }
    if (b.available !== b.produced) {
      issues.push({
        tag: p.tag,
        code: "withdrawn",
        detail: "Carton contents were withdrawn before delivery",
      });
      continue;
    }
    const key = JSON.stringify([p.destination, p.receipt]);
    const group = proposed.get(key) ?? {
      destination: p.destination,
      receipt: p.receipt!,
      tags: [],
    };
    group.tags.push(p.tag);
    proposed.set(key, group);
  }
  if (spec.completeOrder)
    for (const [tag, b] of cartons) {
      if ((b.available || b.shippedTo) && !inLoad.has(tag))
        issues.push({
          tag,
          code: "missing-dispatch",
          detail: "Physical carton absent from complete-order load",
        });
    }
  const scannedReceipts = new Map(dispatch.parcels.map((p) => [p.tag, p.receipt]));
  const disputedReceipts = new Set(issues.map((i) => scannedReceipts.get(i.tag)).filter(Boolean));
  const events: Extract<ProductionEvent, { kind: "ship" }>[] = [];
  for (const g of proposed.values()) {
    // A signed receipt covers its entire scanned group. Never automatically
    // acknowledge a subset while another carton on the receipt is disputed.
    if (disputedReceipts.has(g.receipt)) continue;
    const packages = g.tags.sort();
    const id =
      "pod-" +
      createHash("sha256")
        .update(JSON.stringify([journal.order, dispatch.fingerprint, g.receipt, packages]))
        .digest("hex")
        .slice(0, 32);
    events.push({
      kind: "ship",
      id,
      at: spec.asOf,
      packages,
      destination: g.destination,
      delivery: g.receipt,
    });
  }
  const later = journal.events.some((e) => e.at > spec.asOf);
  if (!later && events.length)
    productionTrace(
      plan,
      stockLedger,
      { ...journal, events: [...journal.events, ...events] },
      spec.asOf
    );
  return {
    order: journal.order,
    shipment: dispatch.shipment,
    asOf: spec.asOf,
    manifest: dispatch.fingerprint,
    matched,
    inTransit,
    issues,
    historical: later,
    events: later ? [] : events,
  };
}
