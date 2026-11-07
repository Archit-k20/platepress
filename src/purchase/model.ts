import { z } from "zod";
import { instant, stockroomId } from "../inventory/schema.js";

const qty = z.number().int().positive().max(100_000_000);
const cost = z.number().int().min(0).max(1_000_000_000);
export const dateOnly = z
  .string()
  .regex(/^\d{4}-\d\d-\d\d$/)
  .refine(
    (s) => Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0, 10) === s,
    "Invalid calendar date"
  );
export const businessCalendar = z
  .strictObject({
    days: z.array(z.number().int().min(0).max(6)).min(1).max(7).default([1, 2, 3, 4, 5]),
    closed: z.array(dateOnly).max(4096).default([]),
    open: z.array(dateOnly).max(4096).default([]),
  })
  .superRefine((c, ctx) => {
    const closed = new Set(c.closed);
    if (c.open.some((d) => closed.has(d)))
      ctx.addIssue({ code: "custom", message: "Day listed as both open and closed" });
  });
const vendor = z.strictObject({
  id: stockroomId,
  dispatch: businessCalendar.default({ days: [1, 2, 3, 4, 5], closed: [], open: [] }),
  cutoffHourUtc: z.number().int().min(1).max(24).default(24),
  minimum: cost.default(0),
  freight: cost.default(0),
  freeFreightAt: cost.optional(),
});
const offer = z
  .strictObject({
    id: stockroomId,
    vendor: stockroomId,
    stock: stockroomId,
    packSize: qty,
    minimumPacks: qty.default(1),
    availablePacks: qty,
    orderMultiple: qty.default(1),
    leadDays: z.number().int().min(0).max(365),
    validFrom: dateOnly.optional(),
    validThrough: dateOnly.optional(),
    setup: cost.default(0),
    pricing: z.enum(["volume", "graduated"]).default("volume"),
    tiers: z
      .array(z.strictObject({ from: qty, perPack: cost }))
      .min(1)
      .max(256),
  })
  .superRefine((o, ctx) => {
    if (o.validFrom && o.validThrough && o.validFrom > o.validThrough)
      ctx.addIssue({ code: "custom", message: "Offer validity interval is reversed" });
    if (o.tiers[0]?.from !== 1 || o.tiers.some((t, i) => i > 0 && t.from <= o.tiers[i - 1].from))
      ctx.addIssue({
        code: "custom",
        message: "Price tiers must begin at one and increase strictly",
      });
  });
const line = z.strictObject({
  stock: stockroomId,
  quantity: qty,
  maxSurplus: z.number().int().min(0).max(100_000_000).default(0),
  requiredOn: dateOnly,
  allowedVendors: z.array(stockroomId).min(1).optional(),
});
function unique(values: string[], label: string, ctx: z.RefinementCtx) {
  if (new Set(values).size !== values.length)
    ctx.addIssue({ code: "custom", message: "Duplicate " + label });
}
export const requestSchema = z
  .strictObject({
    id: stockroomId,
    at: instant,
    currency: z.string().regex(/^[A-Z]{3}$/),
    vendors: z.array(vendor).min(1).max(512),
    offers: z.array(offer).min(1).max(10000),
    demand: z.array(line).min(1).max(128),
    maxVendors: z.number().int().min(1).max(512).default(512),
    searchLimit: z.number().int().min(1).max(5_000_000).default(200_000),
  })
  .superRefine((r, ctx) => {
    unique(
      r.vendors.map((v) => v.id),
      "vendor",
      ctx
    );
    unique(
      r.offers.map((o) => o.id),
      "offer",
      ctx
    );
    unique(
      r.demand.map((l) => l.stock),
      "demand stock",
      ctx
    );
    const vendors = new Set(r.vendors.map((v) => v.id));
    for (const o of r.offers)
      if (!vendors.has(o.vendor))
        ctx.addIssue({ code: "custom", message: "Unknown offer vendor " + o.vendor });
    for (const l of r.demand)
      for (const id of l.allowedVendors ?? [])
        if (!vendors.has(id))
          ctx.addIssue({ code: "custom", message: "Unknown allowed vendor " + id });
  });
export type PurchaseRequest = z.output<typeof requestSchema>;
export type Vendor = PurchaseRequest["vendors"][number];
export type Offer = PurchaseRequest["offers"][number];
export type Demand = PurchaseRequest["demand"][number];
export type BusinessCalendar = z.output<typeof businessCalendar>;
export function safeAmount(n: number) {
  if (!Number.isSafeInteger(n) || n < 0)
    throw new Error("Amount exceeds supported integer precision");
  return n;
}
export interface OfferChoice {
  stock: string;
  offer: string;
  vendor: string;
  packs: number;
  packSize: number;
  quantity: number;
  required: number;
  surplus: number;
  arrival: string;
  goods: number;
  setup: number;
  subtotal: number;
}
export interface VendorCharge {
  vendor: string;
  subtotal: number;
  freight: number;
  total: number;
}
export interface Basket {
  lines: OfferChoice[];
  vendors: VendorCharge[];
  total: number;
  surplus: number;
  latestArrival: string;
}
