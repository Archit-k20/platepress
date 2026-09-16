import { z } from "zod";
import type { CostEstimate } from "./calculate.js";
import { sum, ratio } from "./math.js";
import { inventoryAt } from "../inventory/ledger.js";
import { instant, stockroomId } from "../inventory/schema.js";

const actualRow = z.strictObject({
  category: z.enum(["material", "machine", "labor", "consumable", "external", "overhead"]),
  stage: stockroomId,
  resource: stockroomId,
  basis: z.string().min(1),
  units: z.number().int().min(0),
  amount: z.number().int().min(0),
});
const query = z.strictObject({
  fingerprint: z.string(),
  currency: z.string(),
  charges: z.array(actualRow).max(500_000),
});
type Row = z.output<typeof actualRow>;
const key = (l: Row) => JSON.stringify([l.category, l.stage, l.resource, l.basis]);
function grouped(rows: Row[]) {
  const groups = new Map<string, Row>();
  for (const l of rows) {
    const id = key(l),
      prev = groups.get(id);
    if (prev) {
      prev.units = sum([prev.units, l.units]);
      prev.amount = sum([prev.amount, l.amount]);
    } else groups.set(id, { ...l });
  }
  return groups;
}
export function costVariance(estimate: CostEstimate, input: unknown) {
  const observations = query.parse(input);
  if (
    observations.fingerprint !== estimate.fingerprint ||
    observations.currency !== estimate.currency
  )
    throw new Error("Actual and estimated costs require the same job revision and currency");
  const planned = grouped(estimate.charges),
    actual = grouped(observations.charges);
  const keys = [...new Set([...planned.keys(), ...actual.keys()])].sort();
  const lines = keys.map((k) => {
    const p = planned.get(k),
      a = actual.get(k),
      ref = (p ?? a)!;
    const plannedUnits = p?.units ?? 0,
      actualUnits = a?.units ?? 0,
      budget = p?.amount ?? 0,
      spent = a?.amount ?? 0;
    const modeled = plannedUnits ? ratio(actualUnits, budget, plannedUnits) : 0;
    return {
      category: ref.category,
      stage: ref.stage,
      resource: ref.resource,
      basis: ref.basis,
      plannedUnits,
      actualUnits,
      budget,
      spent,
      variance: spent - budget,
      usageVariance: modeled - budget,
      rateVariance: spent - modeled,
      coverage: p ? (a ? ("matched" as const) : ("budget-only" as const)) : ("unplanned" as const),
    };
  });
  const spent = sum(lines.map((l) => l.spent)),
    budget = estimate.cost;
  return {
    job: estimate.job,
    fingerprint: estimate.fingerprint,
    currency: estimate.currency,
    budget,
    spent,
    variance: spent - budget,
    usageVariance: sum(lines.map((l) => l.usageVariance)),
    rateVariance: sum(lines.map((l) => l.rateVariance)),
    lines,
  };
}
const valuation = z.strictObject({
  order: stockroomId,
  asOf: instant.optional(),
  lots: z
    .array(
      z.strictObject({
        lot: stockroomId,
        minor: z.number().int().nonnegative(),
        perSheets: z.number().int().positive(),
      })
    )
    .max(100_000),
});
export function costStockIssues(ledger: unknown, input: unknown) {
  const v = valuation.parse(input),
    snap = inventoryAt(ledger, v.asOf);
  const rates = new Map(v.lots.map((l) => [l.lot, l]));
  if (rates.size !== v.lots.length) throw new Error("Repeated lot valuation");
  const lots = new Map(snap.lots.map((l) => [l.id, l]));
  const groups = new Map<string, { lot: string; stock: string; units: number; priceLot: string }>();
  const costOrigins = new Map<string, string>();
  function rateLot(id: string) {
    const chain: string[] = [];
    let current = id;
    while (!rates.has(current) && !costOrigins.has(current)) {
      chain.push(current);
      const parent = lots.get(current)?.origin;
      if (!parent) throw new Error("Missing valuation for lot " + id);
      current = parent;
    }
    const source = costOrigins.get(current) ?? current;
    for (const c of chain) costOrigins.set(c, source);
    return source;
  }
  for (const e of snap.issues) {
    if (e.order !== v.order || e.returned === e.quantity) continue;
    let row = groups.get(e.lot);
    if (!row) {
      row = { lot: e.lot, stock: lots.get(e.lot)!.stock, units: 0, priceLot: rateLot(e.lot) };
      groups.set(e.lot, row);
    }
    row.units = sum([row.units, e.quantity - e.returned]);
  }
  const issues = [...groups.values()].map((r) => {
    const rate = rates.get(r.priceLot)!;
    return { ...r, amount: ratio(r.units, rate.minor, rate.perSheets) };
  });
  const charges: Row[] = issues.map((r) => ({
    category: "material",
    stage: "paper",
    resource: r.stock,
    basis: "sheet",
    units: r.units,
    amount: r.amount,
  }));
  return {
    order: v.order,
    asOf: snap.asOf,
    issues,
    charges,
    total: sum(charges.map((l) => l.amount)),
  };
}
