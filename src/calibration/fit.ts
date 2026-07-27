import { z } from "zod";
import {
  fitAffine,
  inverse,
  describe,
  project,
  residual,
  stats,
  type Affine,
  type Correspondence,
  type FitMode,
} from "./affine.js";
import { registrationTarget } from "./target.js";

const measurement = z.strictObject({
  id: z.string().min(1),
  x: z.number().finite(),
  y: z.number().finite(),
  weight: z.number().positive().max(1e6).default(1),
});
const options = z.strictObject({
  mode: z.enum(["translation", "similarity", "affine"]).default("affine"),
  rejectDistance: z.number().positive().max(1e6).optional(),
  minCoverage: z.number().min(0).max(1).default(0),
  maxRms: z.number().nonnegative().default(100),
  maxError: z.number().nonnegative().default(250),
  maxCorrection: z.number().positive().default(5000),
});
export const measurementSet = z.strictObject({
  fingerprint: z.string(),
  face: z.enum(["front", "back"]),
  measurements: z.array(measurement).min(1).max(1024),
  options: options.default(() => options.parse({})),
});
function hypotheses(count: number, need: number): number[][] {
  if (need === 1) return Array.from({ length: count }, (_, i) => [i]);
  const sets: number[][] = [];
  if ((need === 2 && count <= 32) || (need === 3 && count <= 14)) {
    for (let a = 0; a < count; a++)
      for (let b = a + 1; b < count; b++) {
        if (need === 2) sets.push([a, b]);
        else for (let c = b + 1; c < count; c++) sets.push([a, b, c]);
      }
    return sets;
  }
  // Reproducible sample of triples/pairs across the whole (ID-sorted) target.
  let seed = 123456789;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const seen = new Set<string>();
  for (let trial = 0; trial < 768 && sets.length < 384; trial++) {
    const ids = new Set<number>();
    while (ids.size < need) ids.add(Math.floor(random() * count));
    const group = [...ids].sort((a, b) => a - b),
      k = group.join(",");
    if (!seen.has(k)) {
      sets.push(group);
      seen.add(k);
    }
  }
  return sets;
}
function robust(pairs: Correspondence[], mode: FitMode, threshold: number) {
  const need = mode === "translation" ? 1 : mode === "similarity" ? 2 : 3;
  if (pairs.length < need) throw new Error("Insufficient calibration measurements");
  let best: Correspondence[] = [],
    weight = -1,
    error = Infinity;
  for (const group of hypotheses(pairs.length, need)) {
    let m: Affine;
    try {
      m = fitAffine(
        group.map((i) => pairs[i]),
        mode
      );
    } catch {
      continue;
    }
    const inliers: Correspondence[] = [];
    let score = 0,
      squared = 0;
    for (const p of pairs) {
      const d = residual(m, p).distance;
      if (d <= threshold) {
        inliers.push(p);
        score += p.weight;
        squared += d * d * p.weight;
      }
    }
    if (
      inliers.length > best.length ||
      (inliers.length === best.length && (score > weight || (score === weight && squared < error)))
    ) {
      best = inliers;
      weight = score;
      error = squared;
    }
  }
  if (best.length < need) throw new Error("Calibration marks yield no consistent transform");
  // Tighten on the consensus fit. Removed observations cannot oscillate in and out.
  while (true) {
    const m = fitAffine(best, mode),
