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
      trimmed = best.filter((p) => residual(m, p).distance <= threshold);
    if (trimmed.length === best.length) return { m, used: best };
    if (trimmed.length < need) throw new Error("Refit left too few calibration marks");
    best = trimmed;
  }
}
function hullArea(points: { x: number; y: number }[]) {
  const p = [...points].sort((a, b) => a.x - b.x || a.y - b.y);
  if (p.length < 3) return 0;
  const cross = (a: (typeof p)[number], b: (typeof p)[number], c: (typeof p)[number]) =>
    (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
  function half(order: typeof p) {
    const out: typeof p = [];
    for (const point of order) {
      while (out.length >= 2 && cross(out[out.length - 2], out[out.length - 1], point) <= 0)
        out.pop();
      out.push(point);
    }
    out.pop();
    return out;
  }
  const hull = [...half(p), ...half([...p].reverse())];
  let twice = 0;
  for (let i = 0; i < hull.length; i++) {
    const a = hull[i],
      b = hull[(i + 1) % hull.length];
    twice += a.x * b.y - a.y * b.x;
  }
  return Math.abs(twice) / 2;
}
export function calibrate(input: unknown, sample: unknown) {
  const target = registrationTarget(input),
    data = measurementSet.parse(sample);
  if (data.fingerprint !== target.fingerprint)
    throw new Error("Measurements belong to a different target");
  if (data.face === "back" && !target.duplex) throw new Error("Simplex target has no reverse face");
  const marks = new Map(target.marks.map((m) => [m.id, m]));
  const measured = new Set<string>();
  const pairs: Correspondence[] = data.measurements
    .map((v) => {
      const m = marks.get(v.id);
      if (!m) throw new Error("Unknown measured mark: " + v.id);
      if (measured.has(v.id)) throw new Error("Duplicate measured mark: " + v.id);
      measured.add(v.id);
      return {
        id: v.id,
        expected: { x: m.x, y: m.y },
        observed: { x: v.x, y: v.y },
        weight: v.weight,
      };
    })
    .sort((a, b) => (a.id < b.id ? -1 : 1));
  const opts = data.options;
  const fit =
    opts.rejectDistance === undefined
      ? { m: fitAffine(pairs, opts.mode), used: pairs }
      : robust(pairs, opts.mode, opts.rejectDistance);
  const used = new Set(fit.used.map((p) => p.id));
  const residuals = pairs.map((p) => ({ ...residual(fit.m, p), used: used.has(p.id) }));
  const errors = stats(residuals.filter((r) => r.used).map((r) => r.distance));
  const coverage =
    hullArea(fit.used.map((p) => p.expected)) /
    ((target.width - 2 * target.margin) * (target.height - 2 * target.margin));
  const correction = inverse(fit.m);
  const corners = [
    { x: 0, y: 0 },
    { x: 0, y: target.height },
    { x: target.width, y: 0 },
    { x: target.width, y: target.height },
  ];
  const maxCorrection = Math.max(
    ...corners.map((p) => {
      const q = project(correction, p);
      return Math.hypot(q.x - p.x, q.y - p.y);
    })
  );
  const reasons: string[] = [];
  if (describe(fit.m).mirrored) reasons.push("reflected");
  if (coverage + 1e-12 < opts.minCoverage) reasons.push("coverage");
  if (errors.rms > opts.maxRms + 1e-8) reasons.push("rms");
  if (errors.max > opts.maxError + 1e-8) reasons.push("residual");
  if (maxCorrection > opts.maxCorrection) reasons.push("travel");
  return {
    version: 1 as const,
    fingerprint: target.fingerprint,
    face: data.face,
    width: target.width,
    height: target.height,
    mode: opts.mode,
    forward: fit.m,
    correction,
    parameters: describe(fit.m),
    errors,
    coverage,
    maxCorrection,
    accepted: !reasons.length,
    reasons,
    residuals,
    missing: target.marks.filter((m) => !measured.has(m.id)).map((m) => m.id),
  };
}
export type Calibration = ReturnType<typeof calibrate>;
