import { z } from "zod";
import type { Plan } from "../types.js";

export const length = z.number().int().min(0).max(5_000_000);
export const positiveLength = length.min(1);
const weight = z.number().int().min(1).max(5000);
const material = z
  .strictObject({
    stock: z.string().min(1),
    caliper: positiveLength,
    minus: length.default(0),
    plus: length.default(0),
    gsm: weight,
    compressionBps: z.number().int().min(0).max(9999).default(0),
  })
  .superRefine((m, ctx) => {
    if (m.minus >= m.caliper)
      ctx.addIssue({ code: "custom", message: "Minimum paper caliper must be positive" });
  });
const insert = z.strictObject({
  id: z.string().min(1),
  stock: z.string().min(1),
  leaves: z.number().int().min(1).max(1000),
  width: positiveLength,
  height: positiveLength,
});
const spec = z.strictObject({
  stocks: z.array(material).min(1).max(256),
  inserts: z.array(insert).max(256).default([]),
  adhesive: length.default(0),
  swellPerSignature: length.default(0),
  roundTo: positiveLength.default(1),
  measured: z
    .strictObject({ minimum: positiveLength, nominal: positiveLength, maximum: positiveLength })
    .optional(),
});
export interface Gauge {
  minimum: number;
  nominal: number;
  maximum: number;
}
export interface MaterialUsage {
  stock: string;
  leaves: number;
  gsm: number;
  massMilligrams: number;
  thickness: Gauge;
}
export interface BookBlock {
  job: string;
  fingerprint: string;
  trim: { width: number; height: number };
  paper: MaterialUsage[];
  signatures: number;
  leaves: number;
  massMilligrams: number;
  bulk: Gauge;
  allowance: { adhesive: number; sewing: number };
  calculated: Gauge;
  spine: Gauge;
  basis: "measured" | "calculated";
}
function rounded(n: bigint, d: bigint) {
  return (2n * n + d) / (2n * d);
}
function asNumber(n: bigint) {
  const value = Number(n);
  if (!Number.isSafeInteger(value)) throw new Error("Physical estimate exceeds integer precision");
  return value;
}
function assertGauge(g: Gauge) {
  if (g.minimum > g.nominal || g.nominal > g.maximum)
    throw new Error("Book block gauge range is reversed");
}
export function bookBlock(plan: Plan, input: unknown): BookBlock {
  const s = spec.parse(input);
  const materials = new Map(s.stocks.map((m) => [m.stock, m]));
  if (materials.size !== s.stocks.length) throw new Error("Duplicate caliper stock");
  const used = new Map<string, { leaves: number; area: bigint }>();
  const accumulate = (id: string, leaves: number, w: number, h: number) => {
    if (!materials.has(id)) throw new Error("Missing physical properties for stock " + id);
    const prior = used.get(id) ?? { leaves: 0, area: 0n };
    prior.leaves += leaves;
    prior.area += BigInt(w) * BigInt(h) * BigInt(leaves);
    used.set(id, prior);
  };
  for (const signature of plan.signatures)
    accumulate(signature.stock, signature.sheetIds.length * 2, plan.trim.width, plan.trim.height);
  const insertIds = new Set<string>();
  for (const extra of s.inserts) {
    if (insertIds.has(extra.id)) throw new Error("Duplicate block insert " + extra.id);
    if (extra.width > plan.trim.width || extra.height > plan.trim.height)
