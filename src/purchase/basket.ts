import {
  requestSchema,
  safeAmount,
  type PurchaseRequest,
  type Basket,
  type OfferChoice,
  type VendorCharge,
  type Vendor,
} from "./model.js";
import { rangeFor, priceChoice, type ChoiceRange, type RejectedOffer } from "./pricing.js";

const order = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
interface DemandOptions {
  stock: string;
  ranges: ChoiceRange[];
  rejected: RejectedOffer[];
  count: number;
}
function prepare(r: PurchaseRequest, vendors: Map<string, Vendor>): DemandOptions[] {
  const offers = new Map<string, PurchaseRequest["offers"]>();
  for (const o of r.offers) {
    const prior = offers.get(o.stock);
    if (prior) prior.push(o);
    else offers.set(o.stock, [o]);
  }
  return r.demand
    .map((d) => {
      const ranges: ChoiceRange[] = [];
      const rejected: RejectedOffer[] = [];
      for (const o of offers.get(d.stock) ?? []) {
        const range = rangeFor(o, vendors.get(o.vendor)!, d, r.at);
        if ("reason" in range) rejected.push(range);
        else ranges.push(range);
      }
      ranges.sort(
        (a, b) =>
          priceChoice(a, a.first).subtotal - priceChoice(b, b.first).subtotal ||
          order(a.offer.id, b.offer.id)
      );
      const count = ranges.reduce(
        (sum, c) => sum + 1 + (c.last - c.first) / c.offer.orderMultiple,
        0
      );
      return { stock: d.stock, ranges, rejected, count };
    })
    .sort((a, b) => a.count - b.count || order(a.stock, b.stock));
}
function candidate(
  lines: OfferChoice[],
  byVendor: Map<string, number>,
  vendors: Map<string, Vendor>
): Basket | null {
  const charges: VendorCharge[] = [];
  let total = 0;
  for (const [id, subtotal] of byVendor) {
    const v = vendors.get(id)!;
    if (subtotal < v.minimum) return null;
    const freight = v.freeFreightAt !== undefined && subtotal >= v.freeFreightAt ? 0 : v.freight;
    const landed = safeAmount(subtotal + freight);
    total = safeAmount(total + landed);
    charges.push({ vendor: id, subtotal, freight, total: landed });
  }
  return {
    total,
    lines: [...lines].sort((a, b) => order(a.stock, b.stock)),
    vendors: charges.sort((a, b) => order(a.vendor, b.vendor)),
    surplus: lines.reduce((sum, l) => sum + l.surplus, 0),
    latestArrival: lines.reduce((day, l) => (l.arrival > day ? l.arrival : day), ""),
  };
}
function compare(a: Basket, b: Basket) {
  const common =
    a.total - b.total ||
    a.surplus - b.surplus ||
    a.vendors.length - b.vendors.length ||
    order(a.latestArrival, b.latestArrival);
  if (common) return common;
  for (let i = 0; i < a.lines.length; i++) {
    const cmp = order(a.lines[i].offer, b.lines[i].offer) || a.lines[i].packs - b.lines[i].packs;
    if (cmp) return cmp;
  }
  return 0;
}
export function quoteBasket(input: unknown) {
  const r = requestSchema.parse(input);
  const vendors = new Map(r.vendors.map((v) => [v.id, v]));
  const groups = prepare(r, vendors);
  const lines: OfferChoice[] = [];
  const byVendor = new Map<string, number>();
  let visited = 0,
    limited = false;
  const outcome: { best: Basket | null } = { best: null };
  function visit(index: number, subtotal: number) {
    if (index === groups.length) {
      const basket = candidate(lines, byVendor, vendors);
      if (basket && (!outcome.best || compare(basket, outcome.best) < 0)) outcome.best = basket;
      return;
    }
    for (const range of groups[index].ranges) {
      const id = range.offer.vendor;
      const previous = byVendor.get(id);
      if (previous === undefined && byVendor.size === r.maxVendors) continue;
      for (let packs = range.first; packs <= range.last; packs += range.offer.orderMultiple) {
        if (visited >= r.searchLimit) {
          limited = true;
          return;
        }
        visited++;
        const line = priceChoice(range, packs);
        const next = safeAmount(subtotal + line.subtotal);
        // Freight and all remaining charges are nonnegative, even when the current
        // vendor basket is just below its free-freight threshold.
        if (outcome.best && next > outcome.best.total) continue;
        byVendor.set(id, safeAmount((previous ?? 0) + line.subtotal));
        lines.push(line);
        visit(index + 1, next);
        lines.pop();
        if (previous === undefined) byVendor.delete(id);
        else byVendor.set(id, previous);
        if (limited) return;
      }
    }
  }
  if (groups.every((g) => g.count > 0)) visit(0, 0);
  return {
    request: r.id,
    at: r.at,
    currency: r.currency,
    status: limited
      ? ("limit" as const)
      : outcome.best
        ? ("optimal" as const)
        : ("infeasible" as const),
    visited,
    basket: outcome.best,
    availability: groups.map((g) => ({ stock: g.stock, choices: g.count, rejected: g.rejected })),
  };
}
