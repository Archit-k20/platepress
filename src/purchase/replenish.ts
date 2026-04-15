import { z } from "zod";
import { allocatePrintRun } from "../inventory/allocation.js";
import type { Plan } from "../types.js";
import { requestSchema, dateOnly } from "./model.js";
import { quoteBasket } from "./basket.js";

const terms = z.strictObject({
  id: requestSchema.shape.id,
  at: requestSchema.shape.at,
  currency: requestSchema.shape.currency,
  vendors: requestSchema.shape.vendors,
  offers: requestSchema.shape.offers,
  maxVendors: requestSchema.shape.maxVendors,
  searchLimit: requestSchema.shape.searchLimit,
});
const replenishment = z.strictObject({
  terms,
  requiredOn: dateOnly,
  surplusAllowance: z.number().int().min(0).max(100_000_000),
});
export function sourcePrintRun(plan: Plan, ledger: unknown, run: unknown, sourcing: unknown) {
  const stock = allocatePrintRun(plan, ledger, run);
  const spec = replenishment.parse(sourcing);
  if (spec.terms.at < stock.allocation.asOf)
    throw new Error("Quote time precedes stock allocation");
  if (!stock.purchase.length) return { stock, quote: null };
  const quote = quoteBasket({
    ...spec.terms,
    demand: stock.purchase.map((p) => ({
      stock: p.stock,
      quantity: p.shortfall,
      maxSurplus: spec.surplusAllowance,
      requiredOn: spec.requiredOn,
    })),
  });
  return { stock, quote };
}
