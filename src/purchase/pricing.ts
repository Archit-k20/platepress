import type { BusinessCalendar, Vendor, Offer, Demand, OfferChoice } from "./model.js";
import { safeAmount } from "./model.js";
export function deliveryDate(at: string, supplier: Vendor, leadDays: number): string {
  const calendar = compileCalendar(supplier.dispatch);
  const cursor = new Date(at);
  const hour = cursor.getUTCHours();
  cursor.setUTCHours(0, 0, 0, 0);
  if (hour >= supplier.cutoffHourUtc) cursor.setUTCDate(cursor.getUTCDate() + 1);
  while (!calendar(cursor)) cursor.setUTCDate(cursor.getUTCDate() + 1);
  for (let count = 0; count < leadDays;) {
    cursor.setUTCDate(cursor.getUTCDate() + 1);
    if (calendar(cursor)) count++;
  }
  const day = cursor.toISOString().slice(0, 10);
  if (!/^\d{4}-\d\d-\d\d$/.test(day)) throw new Error("Delivery exceeds supported calendar range");
  return day;
}
function compileCalendar(c: BusinessCalendar) {
  const closed = new Set(c.closed),
    open = new Set(c.open),
    days = new Set(c.days);
  return (d: Date) => {
    const key = d.toISOString().slice(0, 10);
    return open.has(key) || (days.has(d.getUTCDay()) && !closed.has(key));
  };
}
export function goodsCost(offer: Offer, packs: number): number {
  if (!Number.isSafeInteger(packs) || packs <= 0)
    throw new Error("Expected a positive whole pack count");
  let total = 0;
  for (let i = 0; i < offer.tiers.length && offer.tiers[i].from <= packs; i++) {
    const tier = offer.tiers[i];
    if (offer.pricing === "volume") total = packs * tier.perPack;
    else {
      const end = Math.min(packs + 1, offer.tiers[i + 1]?.from ?? packs + 1);
      total += (end - tier.from) * tier.perPack;
    }
  }
  return safeAmount(total);
}
export interface ChoiceRange {
  offer: Offer;
  demand: Demand;
  arrival: string;
  first: number;
  last: number;
}
export interface RejectedOffer {
  offer: string;
  reason: "vendor" | "expired" | "future" | "late" | "quantity";
}
export function rangeFor(
  offer: Offer,
  supplier: Vendor,
  demand: Demand,
  at: string
): ChoiceRange | RejectedOffer {
  if (demand.allowedVendors && !demand.allowedVendors.includes(offer.vendor))
    return { offer: offer.id, reason: "vendor" };
  const day = at.slice(0, 10);
  if (offer.validThrough && offer.validThrough < day) return { offer: offer.id, reason: "expired" };
  if (offer.validFrom && offer.validFrom > day) return { offer: offer.id, reason: "future" };
  const arrival = deliveryDate(at, supplier, offer.leadDays);
  if (arrival > demand.requiredOn) return { offer: offer.id, reason: "late" };
  const first =
    offer.orderMultiple *
    Math.ceil(
      Math.max(offer.minimumPacks, Math.ceil(demand.quantity / offer.packSize)) /
        offer.orderMultiple
    );
  const last =
    offer.orderMultiple *
    Math.floor(
      Math.min(
        offer.availablePacks,
        Math.floor((demand.quantity + demand.maxSurplus) / offer.packSize)
      ) / offer.orderMultiple
    );
  if (last < first) return { offer: offer.id, reason: "quantity" };
  return { offer, demand, arrival, first, last };
}
export function priceChoice(r: ChoiceRange, packs: number): OfferChoice {
  const quantity = packs * r.offer.packSize;
  const goods = goodsCost(r.offer, packs);
  return {
    stock: r.demand.stock,
    offer: r.offer.id,
    vendor: r.offer.vendor,
    packs,
    packSize: r.offer.packSize,
    quantity,
    required: r.demand.quantity,
    surplus: quantity - r.demand.quantity,
    arrival: r.arrival,
    goods,
    setup: r.offer.setup,
    subtotal: safeAmount(goods + r.offer.setup),
  };
}
