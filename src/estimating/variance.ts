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
