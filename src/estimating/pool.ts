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
