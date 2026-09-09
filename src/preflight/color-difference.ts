export type Lab = [number, number, number];
export type DifferenceFormula = "de76" | "de94-graphic" | "de00";
export interface ColorDifference {
  formula: DifferenceFormula;
  delta: number;
  dL: number;
  da: number;
  db: number;
  dChroma: number;
  hueDistance: number;
}
const radians = (deg: number) => (deg * Math.PI) / 180;
const cos = (deg: number) => Math.cos(radians(deg));
const sin = (deg: number) => Math.sin(radians(deg));
const angle = (a: number, b: number) => ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360;
export function deltaE00(reference: Lab, measured: Lab) {
  const [l1, a1, b1] = reference,
    [l2, a2, b2] = measured;
  const cbar = (Math.hypot(a1, b1) + Math.hypot(a2, b2)) / 2;
  const seventh = (c: number) => (c === 0 ? 0 : 1 / (1 + (25 / c) ** 7));
  const g = 0.5 * (1 - Math.sqrt(seventh(cbar)));
  const ap1 = a1 * (1 + g),
    ap2 = a2 * (1 + g);
  const cp1 = Math.hypot(ap1, b1),
    cp2 = Math.hypot(ap2, b2);
  const h1 = cp1 ? angle(ap1, b1) : 0,
    h2 = cp2 ? angle(ap2, b2) : 0;
  const neutral = cp1 * cp2 === 0;
  let dh = h2 - h1;
  // Hue is periodic. A half-turn is assigned to the raw signed difference.
  if (neutral) dh = 0;
  else if (dh > 180) dh -= 360;
  else if (dh < -180) dh += 360;
  let meanHue = (h1 + h2) / 2;
  if (neutral) meanHue = h1 + h2;
  else if (Math.abs(h1 - h2) > 180) meanHue += h1 + h2 < 360 ? 180 : -180;
  const meanL = (l1 + l2) / 2,
    meanC = (cp1 + cp2) / 2;
  const t =
    1 -
    0.17 * cos(meanHue - 30) +
    0.24 * cos(2 * meanHue) +
    0.32 * cos(3 * meanHue + 6) -
    0.2 * cos(4 * meanHue - 63);
  const lightness =
    (l2 - l1) / (1 + (0.015 * (meanL - 50) ** 2) / Math.sqrt(20 + (meanL - 50) ** 2));
  const chroma = (cp2 - cp1) / (1 + 0.045 * meanC);
  const hue = (2 * Math.sqrt(cp1 * cp2) * sin(dh / 2)) / (1 + 0.015 * meanC * t);
  const theta = 30 * Math.exp(-(((meanHue - 275) / 25) ** 2));
  const rotation = -2 * Math.sqrt(seventh(meanC)) * sin(2 * theta);
  return Math.sqrt(Math.max(0, lightness ** 2 + chroma ** 2 + hue ** 2 + rotation * chroma * hue));
}
export function colorDifference(
  reference: Lab,
  measured: Lab,
  formula: DifferenceFormula = "de00"
): ColorDifference {
  if (![...reference, ...measured].every(Number.isFinite))
    throw new Error("Color difference requires finite Lab coordinates");
  const [dl, da, db] = measured.map((v, i) => v - reference[i]);
  const c1 = Math.hypot(reference[1], reference[2]),
    c2 = Math.hypot(measured[1], measured[2]);
  const dc = c2 - c1,
    dh = Math.sqrt(Math.max(0, da * da + db * db - dc * dc));
  let delta: number;
  switch (formula) {
    case "de76":
      delta = Math.hypot(dl, da, db);
      break;
    case "de94-graphic":
      delta = Math.hypot(dl, dc / (1 + 0.045 * c1), dh / (1 + 0.015 * c1));
      break;
    case "de00":
      delta = deltaE00(reference, measured);
      break;
    default:
      throw new Error("Unsupported color difference formula");
  }
  return { formula, delta, dL: dl, da, db, dChroma: dc, hueDistance: dh };
}
export function quantile(sorted: readonly number[], p: number) {
  if (p < 0 || p > 1 || !Number.isFinite(p))
    throw new Error("Quantile must lie between zero and one");
  if (!sorted.length) return null;
  const at = (sorted.length - 1) * p,
    lower = Math.floor(at),
    frac = at - lower;
  return sorted[lower] * (1 - frac) + sorted[Math.min(lower + 1, sorted.length - 1)] * frac;
}
export function distribution(values: readonly number[]) {
  if (!values.every(Number.isFinite)) throw new Error("Nonfinite observation in distribution");
  const sorted = [...values].sort((a, b) => a - b);
  const mean = sorted.length ? sorted.reduce((s, x) => s + x, 0) / sorted.length : null;
  const variance =
    mean !== null && sorted.length >= 2
      ? sorted.reduce((s, x) => s + (x - mean) ** 2, 0) / (sorted.length - 1)
      : null;
  return {
    count: sorted.length,
    min: sorted[0] ?? null,
    max: sorted.at(-1) ?? null,
    mean,
    median: quantile(sorted, 0.5),
    p95: quantile(sorted, 0.95),
    standardDeviation: variance === null ? null : Math.sqrt(variance),
  };
}
