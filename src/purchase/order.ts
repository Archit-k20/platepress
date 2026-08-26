import { z } from "zod";
import { createHash } from "node:crypto";
import { instant, stockroomId } from "../inventory/schema.js";
import { requestSchema, safeAmount, dateOnly } from "./model.js";
import { rangeFor, priceChoice } from "./pricing.js";

const quantity = z.number().int().min(1).max(200_000_000);
const amount = z.number().int().nonnegative();
const orderLine = z.strictObject({
  stock: stockroomId,
  offer: stockroomId,
  packs: quantity,
  packSize: quantity,
  ordered: quantity,
  required: quantity,
  arrival: dateOnly,
  goods: amount,
  setup: amount,
});
export const orderSchema = z
  .strictObject({
    version: z.literal(1),
    id: stockroomId,
    request: stockroomId,
    placed: instant,
    vendor: stockroomId,
    currency: z.string().regex(/^[A-Z]{3}$/),
    lines: z.array(orderLine).min(1).max(128),
    freight: amount,
    total: amount,
  })
  .superRefine((o, ctx) => {
    if (new Set(o.lines.map((l) => l.stock)).size !== o.lines.length)
      ctx.addIssue({ code: "custom", message: "Purchase order repeats a stock" });
    for (const l of o.lines) {
      if (l.packs * l.packSize !== l.ordered || l.required > l.ordered)
        ctx.addIssue({ code: "custom", message: "Invalid purchase line quantities" });
    }
    const total = o.lines.reduce((n, l) => n + l.goods + l.setup, o.freight);
    if (!Number.isSafeInteger(total) || total !== o.total)
      ctx.addIssue({ code: "custom", message: "Purchase order total does not reconcile" });
  });
export type PurchaseOrder = z.output<typeof orderSchema>;
export const selectionSchema = z
  .array(z.strictObject({ offer: stockroomId, packs: quantity }))
  .min(1)
  .max(128);
export function documentId(prefix: string, parts: string[]) {
  return (
    prefix + "-" + createHash("sha256").update(JSON.stringify(parts)).digest("hex").slice(0, 40)
  );
}
export function issueOrders(input: unknown, picks: unknown): PurchaseOrder[] {
  const request = requestSchema.parse(input);
  const selected = selectionSchema.parse(picks);
  const needed = new Map(request.demand.map((d) => [d.stock, d]));
  const vendors = new Map(request.vendors.map((v) => [v.id, v]));
  const offers = new Map(request.offers.map((o) => [o.id, o]));
  const groups = new Map<string, PurchaseOrder["lines"]>();
  for (const pick of selected) {
    const offer = offers.get(pick.offer);
    if (!offer) throw new Error("Unknown selected offer " + pick.offer);
    const demand = needed.get(offer.stock);
    if (!demand) throw new Error("Unexpected or repeated purchase stock " + offer.stock);
    needed.delete(offer.stock);
    const r = rangeFor(offer, vendors.get(offer.vendor)!, demand, request.at);
    if ("reason" in r) throw new Error("Offer cannot serve order: " + r.reason);
    if (pick.packs < r.first || pick.packs > r.last || pick.packs % offer.orderMultiple)
      throw new Error("Selected pack count outside offer or demand limits");
    const priced = priceChoice(r, pick.packs);
    const line = {
      stock: demand.stock,
      offer: offer.id,
      packSize: offer.packSize,
      packs: pick.packs,
      ordered: priced.quantity,
      required: demand.quantity,
      arrival: r.arrival,
      goods: priced.goods,
      setup: offer.setup,
    };
    const lines = groups.get(offer.vendor);
    if (lines) lines.push(line);
    else groups.set(offer.vendor, [line]);
  }
  if (needed.size) throw new Error("Missing purchase stock " + [...needed.keys()].join(", "));
  if (groups.size > request.maxVendors) throw new Error("Too many purchase vendors");
  const orders: PurchaseOrder[] = [];
  for (const [id, lines] of groups) {
    const v = vendors.get(id)!;
    const subtotal = safeAmount(lines.reduce((n, l) => n + l.goods + l.setup, 0));
    if (subtotal < v.minimum) throw new Error("Purchase below vendor minimum for " + id);
    const freight = v.freeFreightAt !== undefined && subtotal >= v.freeFreightAt ? 0 : v.freight;
    orders.push(
      orderSchema.parse({
        version: 1,
        id: documentId("po", [request.id, id]),
        request: request.id,
        placed: request.at,
        vendor: id,
        currency: request.currency,
        lines: lines.sort((a, b) => (a.stock < b.stock ? -1 : 1)),
        freight,
        total: safeAmount(subtotal + freight),
      })
    );
  }
  return orders.sort((a, b) => (a.vendor < b.vendor ? -1 : 1));
}
export function prorate(goods: number, units: number, ordered: number) {
  if (
    ![goods, units, ordered].every((n) => Number.isSafeInteger(n) && n >= 0) ||
    !ordered ||
    units > ordered
  )
    throw new Error("Invalid purchase line proration");
  const denominator = BigInt(ordered);
  return Number((2n * BigInt(goods) * BigInt(units) + denominator) / (2n * denominator));
}
