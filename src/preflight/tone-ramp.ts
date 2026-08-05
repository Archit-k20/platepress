import { z } from "zod";
import { distribution } from "./color-difference.js";
import { fieldIndices, fieldNumber, type CgatsTable } from "./cgats.js";

const pct = z.number().finite().min(0).max(100);
const target = z
  .array(z.strictObject({ nominal: pct, desired: pct }))
  .min(2)
  .max(4096);
const channel = z.strictObject({
  name: z.string().trim().min(1),
  tintField: z.string().min(1),
  densityField: z.string().min(1),
  zeroFields: z.array(z.string().min(1)).default([]),
  n: z.number().positive().max(30).default(1),
  target: target.default([
    { nominal: 0, desired: 0 },
    { nominal: 100, desired: 100 },
  ]),
});
const spec = z.strictObject({
  idField: z.string().min(1).default("SAMPLE_ID"),
  channels: z.array(channel).min(1).max(32),
  steps: z.array(pct).min(2).max(4096).default([0, 5, 10, 20, 30, 40, 50, 60, 70, 80, 90, 95, 100]),
  zeroTolerance: z.number().min(0).max(1).default(0.001),
  inversePlateau: z.enum(["low", "midpoint", "high"]).default("midpoint"),
  minimumSolidContrast: z.number().positive().max(5).default(0.1),
});
export type ToneRampSpecification = z.input<typeof spec>;
interface Read {
  row: number;
  id: string;
  tint: number;
  density: number;
}
export interface TonePoint {
  input: number;
  observed: number;
  weight: number;
}
export interface FittedTone {
  input: number;
  observed: number;
  weight: number;
  fitted: number;
  block: number;
}
function strictAscending(values: number[], name: string) {
  if (values.some((v, i) => !Number.isFinite(v) || (i > 0 && v <= values[i - 1])))
    throw new Error(name + " must be strictly increasing and finite");
}
/** Weighted pooled-adjacent-violators fit. Each pool stores its weighted sum,
 * making the total work bounded by a linear number of insertions and merges. */
export function monotoneToneFit(points: TonePoint[]): FittedTone[] {
  if (points.length < 2) throw new Error("A fitted press curve requires at least two readings");
  strictAscending(
    points.map((p) => p.input),
    "Tone curve inputs"
  );
  const blocks: { first: number; last: number; sum: number; weight: number }[] = [];
  for (const [index, p] of points.entries()) {
    if (!Number.isFinite(p.weight) || p.weight <= 0 || !Number.isFinite(p.observed))
      throw new Error("Invalid tone observation or weight");
    blocks.push({ first: index, last: index, sum: p.observed * p.weight, weight: p.weight });
    while (blocks.length > 1) {
      const b = blocks[blocks.length - 1],
        a = blocks[blocks.length - 2];
      if (a.sum / a.weight <= b.sum / b.weight) break;
      a.last = b.last;
      a.sum += b.sum;
      a.weight += b.weight;
      blocks.pop();
    }
  }
  const fitted: FittedTone[] = [];
  for (const [block, b] of blocks.entries()) {
    const mean = b.sum / b.weight;
    for (let i = b.first; i <= b.last; i++) fitted.push({ ...points[i], fitted: mean, block });
  }
  return fitted;
}
function interpolate(x: number, x0: number, x1: number, y0: number, y1: number) {
  return x0 === x1 ? y0 : y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
}
function firstAtOrAbove(grid: readonly number[], v: number) {
  let lo = 0,
    hi = grid.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (grid[mid] < v) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}
export function toneResponse(points: readonly FittedTone[]) {
  if (points.length < 2) throw new Error("Tone response requires a fitted curve");
  const x = points.map((p) => p.input),
    y = points.map((p) => p.fitted);
  strictAscending(x, "Tone curve input");
  if (y.some((n, i) => !Number.isFinite(n) || (i > 0 && n < y[i - 1])))
    throw new Error("Fitted tone must be nondecreasing");
  function at(q: number) {
    if (!Number.isFinite(q) || q < x[0] || q > x[x.length - 1])
      throw new Error("Input tone outside fitted range");
    const i = firstAtOrAbove(x, q);
    return i === 0 ? y[0] : interpolate(q, x[i - 1], x[i], y[i - 1], y[i]);
  }
  function invert(q: number, policy: "low" | "midpoint" | "high" = "midpoint") {
    if (!Number.isFinite(q)) throw new Error("Nonfinite target tone");
    if (q < y[0] || q > y[y.length - 1]) throw new Error("Target exceeds measured press response");
    const i = firstAtOrAbove(y, q);
    if (y[i] !== q) {
      const t = interpolate(q, y[i - 1], y[i], x[i - 1], x[i]);
      return { input: t, interval: [t, t] as [number, number] };
    }
    let j = i;
    while (j + 1 < y.length && y[j + 1] === q) j++;
    const chosen = policy === "low" ? x[i] : policy === "high" ? x[j] : (x[i] + x[j]) / 2;
    return { input: chosen, interval: [x[i], x[j]] as [number, number] };
  }
  return { at, invert };
}
export function apparentTone(density: number, paper: number, solid: number, n = 1) {
  if (![density, paper, solid, n].every(Number.isFinite) || solid <= paper || n <= 0)
    throw new Error("Invalid paper/solid density contrast or n factor");
  // expm1 preserves the ratio near paper. Values outside 0..100 can be real
  // measurement noise; keep them in evidence, then bound the modeled response.
  const k = -Math.LN10 / n;
  return (100 * Math.expm1(k * (density - paper))) / Math.expm1(k * (solid - paper));
}
function measurementRows(table: CgatsTable, s: z.infer<typeof spec>, ch: z.infer<typeof channel>) {
  const [id, tint, density, ...zero] = fieldIndices(table, [
    s.idField,
    ch.tintField,
    ch.densityField,
    ...ch.zeroFields,
  ]);
  if (ch.zeroFields.includes(ch.tintField))
    throw new Error("Measured tint field cannot also require zero");
  const rows: Read[] = [];
  for (const [index, row] of table.rows.entries()) {
    const name = row[id];
    if (!name.trim()) throw new Error("Missing ramp sample ID at row " + (index + 1));
    if (zero.some((i) => Math.abs(fieldNumber(row[i], table.fields[i], name)) > s.zeroTolerance))
      continue;
    const t = fieldNumber(row[tint], ch.tintField, name),
      d = fieldNumber(row[density], ch.densityField, name);
    if (t < 0 || t > 100) throw new Error("Nominal plate tint outside 0–100 at " + name);
    if (d < -1 || d > 10) throw new Error("Optical density outside supported range at " + name);
    rows.push({ row: index + 1, id: name, tint: t, density: d });
  }
  return rows;
}
const mean = (v: number[]) => v.reduce((a, x) => a + x, 0) / v.length;
function targetResponse(curve: z.infer<typeof target>) {
  const points = [...curve].sort((a, b) => a.nominal - b.nominal);
  if (
    points[0].nominal !== 0 ||
    points[0].desired !== 0 ||
    points.at(-1)!.nominal !== 100 ||
    points.at(-1)!.desired !== 100
  )
    throw new Error("Target must include paper 0→0 and solid 100→100");
  return toneResponse(
    points.map((p) => ({
      input: p.nominal,
      fitted: p.desired,
      observed: p.desired,
      weight: 1,
      block: 0,
    }))
  );
}
function fitChannel(table: CgatsTable, config: z.infer<typeof spec>, ch: z.infer<typeof channel>) {
  const rows = measurementRows(table, config, ch);
  const byTint = new Map<number, Read[]>();
  for (const row of rows) {
    const collection = byTint.get(row.tint);
    if (collection) collection.push(row);
    else byTint.set(row.tint, [row]);
  }
  if (!byTint.has(0) || !byTint.has(100) || byTint.size < 3)
    throw new Error(ch.name + " requires paper, solid and at least one interior tint");
  const paper = mean(byTint.get(0)!.map((r) => r.density)),
    solid = mean(byTint.get(100)!.map((r) => r.density));
  if (solid - paper < config.minimumSolidContrast)
    throw new Error(ch.name + " cannot establish the minimum solid-to-paper contrast");
  const readings = rows.map((row) => ({
    ...row,
    effective: apparentTone(row.density, paper, solid, ch.n),
  }));
  const groups = [...byTint]
    .sort(([a], [b]) => a - b)
    .map(([input, group]) => {
      const effective = group.map((r) => apparentTone(r.density, paper, solid, ch.n)),
        stats = distribution(effective);
      return {
        input,
        rows: group.map((r) => r.row),
        count: group.length,
        meanDensity: mean(group.map((r) => r.density)),
        effective: stats,
        gain: stats.mean! - input,
      };
    });
  const fitted = monotoneToneFit(
    groups.map((g) => ({
      input: g.input,
      observed:
        g.input === 0 ? 0 : g.input === 100 ? 100 : Math.max(0, Math.min(100, g.effective.mean!)),
      weight: g.count,
    }))
  );
  const response = toneResponse(fitted),
    aim = targetResponse(ch.target);
  const compensation = Array.from(new Set(config.steps))
    .sort((a, b) => a - b)
    .map((nominal) => {
      const desired = aim.at(nominal),
        inverse = response.invert(desired, config.inversePlateau);
      // A stock endpoint always maps to its endpoint, even when a noisy plateau
      // extends into the measurable mid-tones.
      const plate = nominal === 0 ? 0 : nominal === 100 ? 100 : inverse.input;
      return {
        nominal,
        desired,
        before: response.at(nominal),
        plate,
        adjustment: plate - nominal,
        predicted: response.at(plate),
        equivalentInterval: inverse.interval,
      };
    });
  const residuals = readings.map((r) => r.effective - response.at(r.tint));
  const outOfRange = readings.filter((r) => r.effective < 0 || r.effective > 100).map((r) => r.row);
  return {
    name: ch.name,
    n: ch.n,
    paper,
    solid,
    groups,
    readings,
    fitted,
    compensation,
    outOfRange,
    residual: distribution(residuals),
    rms: Math.sqrt(mean(residuals.map((v) => v * v))),
  };
}
export function calibrateToneRamps(table: CgatsTable, input: unknown) {
  const config = spec.parse(input);
  if (new Set(config.channels.map((c) => c.name)).size !== config.channels.length)
    throw new Error("Channel names must be unique");
  if (!config.steps.includes(0) || !config.steps.includes(100))
    throw new Error("Output steps must include both endpoints");
  return {
    identifier: table.identifier,
    method: "density",
    channels: config.channels.map((c) => fitChannel(table, config, c)),
  };
}
export function verifyToneRamps(original: CgatsTable, trial: CgatsTable, input: unknown) {
  const config = spec.parse(input);
  const previous = calibrateToneRamps(original, config),
    current = calibrateToneRamps(trial, config);
  return {
    channels: previous.channels.map((before, i) => {
      const after = current.channels[i],
        aim = targetResponse(config.channels[i].target);
      const previousResponse = toneResponse(before.fitted),
        newResponse = toneResponse(after.fitted);
      const steps = Array.from(new Set(config.steps))
        .sort((a, b) => a - b)
        .map((nominal) => {
          const target = aim.at(nominal),
            oldError = previousResponse.at(nominal) - target,
            newError = newResponse.at(nominal) - target;
          return {
            nominal,
            target,
            oldError,
            newError,
            improvement: Math.abs(oldError) - Math.abs(newError),
          };
        });
      return {
        name: before.name,
        steps,
        originalSolid: before.solid,
        trialSolid: after.solid,
        paperDensityShift: after.paper - before.paper,
        originalAbsoluteError: distribution(steps.map((s) => Math.abs(s.oldError))),
        trialAbsoluteError: distribution(steps.map((s) => Math.abs(s.newError))),
      };
    }),
  };
}
