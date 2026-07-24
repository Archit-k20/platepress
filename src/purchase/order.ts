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
