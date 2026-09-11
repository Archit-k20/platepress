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
