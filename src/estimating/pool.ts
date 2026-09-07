import { z } from "zod";
import { apportion, ratio, sum } from "./math.js";
import { stockroomId } from "../inventory/schema.js";
const nonnegative = z.number().int().nonnegative();
const form = z.strictObject({
  job: stockroomId,
  form: stockroomId,
  good: nonnegative,
  impressions: nonnegative,
  areaPerImpression: nonnegative.min(1),
});
const charge = z.strictObject({
  id: stockroomId,
  amount: nonnegative,
  basis: z.enum(["equal-job", "equal-form", "good", "impressions", "printed-area"]),
  jobs: z.array(stockroomId).min(1).optional(),
});
const pool = z.strictObject({
  run: stockroomId,
  currency: z.string().regex(/^[A-Z]{3}$/),
  forms: z.array(form).min(1).max(100_000),
  charges: z.array(charge).max(4096),
});
export function allocateGangCosts(input: unknown) {
  const p = pool.parse(input);
  if (new Set(p.forms.map((f) => JSON.stringify([f.job, f.form]))).size !== p.forms.length)
    throw new Error("Duplicate pooled form");
  if (new Set(p.charges.map((l) => l.id)).size !== p.charges.length)
    throw new Error("Duplicate shared charge");
  const jobStats = new Map<
    string,
    { forms: number; good: number; impressions: number; area: number }
  >();
  for (const f of p.forms) {
    if (f.good > f.impressions)
      throw new Error("Good impressions exceed gross impressions for " + f.form);
    const j = jobStats.get(f.job) ?? { forms: 0, good: 0, impressions: 0, area: 0 };
    j.forms++;
    j.good = sum([j.good, f.good]);
    j.impressions = sum([j.impressions, f.impressions]);
    j.area = sum([j.area, ratio(f.impressions, f.areaPerImpression, 1)]);
    jobStats.set(f.job, j);
  }
  const totals = new Map([...jobStats.keys()].map((id) => [id, 0]));
  const charges = p.charges.map((l) => {
    const jobs = l.jobs ?? [...jobStats.keys()];
    if (new Set(jobs).size !== jobs.length) throw new Error("Repeated shared-charge recipient");
    const weights = jobs.map((id) => {
      const j = jobStats.get(id);
      if (!j) throw new Error("Unknown shared-charge job " + id);
      const weight = {
        "equal-job": 1,
        "equal-form": j.forms,
        good: j.good,
        impressions: j.impressions,
        "printed-area": j.area,
      }[l.basis];
      return { id, weight };
    });
    const shares = apportion(l.amount, weights);
    for (const s of shares) totals.set(s.id, sum([totals.get(s.id)!, s.value]));
    return { id: l.id, amount: l.amount, basis: l.basis, shares };
  });
  return {
    run: p.run,
    currency: p.currency,
    total: sum(p.charges.map((c) => c.amount)),
    charges,
    jobs: [...totals].map(([job, amount]) => ({ job, amount, ...jobStats.get(job)! })),
  };
}
