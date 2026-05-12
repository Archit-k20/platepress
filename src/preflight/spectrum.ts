import { z } from "zod";
import { fieldIndices, fieldNumber, type CgatsTable } from "./cgats.js";
import { labFromXyz } from "./icc-reader.js";
import { colorDifference, distribution, type Lab } from "./color-difference.js";

export interface Spectrum {
  wavelengths: number[];
  values: number[];
}
export interface SpectralPatch {
  id: string;
  spectrum: Spectrum;
}
const samples = z.array(z.number().finite().nonnegative()).min(2).max(8192);
const axis = z.array(z.number().finite().positive()).min(2).max(8192);
const conditionSchema = z.strictObject({
  name: z.string().trim().min(1),
  illuminant: z.strictObject({ wavelengths: axis, values: samples }),
  observer: z.strictObject({ wavelengths: axis, x: samples, y: samples, z: samples }),
  range: z.tuple([z.number().positive(), z.number().positive()]),
});
export type SpectralCondition = z.infer<typeof conditionSchema>;
function checkSeries(wavelengths: readonly number[], values: readonly number[], label: string) {
  if (values.length !== wavelengths.length || values.length < 2)
    throw new Error(label + " has inconsistent spectral dimensions");
  for (let i = 0; i < wavelengths.length; i++) {
    const w = wavelengths[i];
    if (!Number.isFinite(w) || w <= 0 || (i > 0 && w <= wavelengths[i - 1]))
      throw new Error(label + " wavelengths must strictly increase");
    if (!Number.isFinite(values[i]) || values[i] < 0)
      throw new Error(label + " has invalid spectral sample");
  }
}
function singleProperty(table: CgatsTable, name: string) {
  const parts = table.properties[name];
  if (!parts) return undefined;
  if (parts.length !== 1) throw new Error("Invalid spectral metadata " + name);
  return fieldNumber(parts[0], name, "header");
}
/** Read reflective patch values as fractions. Real papers with brighteners can exceed 100%. */
export function reflectanceChart(table: CgatsTable, idField = "SAMPLE_ID"): SpectralPatch[] {
  const idIndex = fieldIndices(table, [idField])[0];
  const deviceClass = table.properties.DEVICE_CLASS?.join(" ").toUpperCase();
  if (deviceClass === "DISPLAY" || deviceClass === "EMISINPUT")
    throw new Error("Emissive measurements cannot be interpreted as reflectance");
  const bands = table.fields
    .flatMap((field, index) => {
      const m = /^SPEC_(\d+(?:\.\d+)?)$/.exec(field);
      return m ? [{ index, nominal: Number(m[1]) }] : [];
    })
    .sort((a, b) => a.nominal - b.nominal);
  if (bands.length < 2 || bands.length > 8192)
    throw new Error("Expected two or more reflectance bands");
  const n = singleProperty(table, "SPECTRAL_BANDS"),
    lo = singleProperty(table, "SPECTRAL_START_NM"),
    hi = singleProperty(table, "SPECTRAL_END_NM");
  if (n !== undefined && n !== bands.length)
    throw new Error("Declared spectral band count differs from fields");
  if ((lo === undefined) !== (hi === undefined))
    throw new Error("Spectral start and end must occur together");
  const wavelengths = bands.map((band, i) => {
    if (lo === undefined || hi === undefined) return band.nominal;
    const exact = lo + ((hi - lo) * i) / (bands.length - 1);
    if (Math.abs(exact - band.nominal) > 0.500001)
      throw new Error("Spectral band names disagree with the declared grid");
    return exact;
  });
  checkSeries(wavelengths, wavelengths, "Reflectance");
  const ids = new Set<string>();
  return table.rows.map((row) => {
    const id = row[idIndex];
    if (!id.trim() || ids.has(id)) throw new Error("Missing or repeated spectral sample ID " + id);
    ids.add(id);
    const values = bands.map((b) => fieldNumber(row[b.index], table.fields[b.index], id) / 100);
    checkSeries(wavelengths, values, id);
    return { id, spectrum: { wavelengths, values } };
  });
}
function sampleAt(w: readonly number[], v: readonly number[], x: number) {
  if (x < w[0] || x > w[w.length - 1]) throw new Error("Spectral extrapolation requested");
  let low = 0,
    high = w.length - 1;
  while (high - low > 1) {
    const mid = (low + high) >> 1;
    if (w[mid] <= x) low = mid;
    else high = mid;
  }
  return v[low] + ((v[high] - v[low]) * (x - w[low])) / (w[high] - w[low]);
}
export function resampleSpectrum(s: Spectrum, wavelengths: readonly number[]): Spectrum {
  checkSeries(s.wavelengths, s.values, "Spectrum");
  checkSeries(wavelengths, wavelengths, "Output grid");
  return {
    wavelengths: [...wavelengths],
    values: wavelengths.map((x) => sampleAt(s.wavelengths, s.values, x)),
  };
}
function knots(range: readonly number[], axes: readonly number[][]) {
  const [lo, hi] = range;
  if (hi <= lo) throw new Error("Spectral range must have positive width");
  const set = new Set([lo, hi]);
  for (const w of axes) {
    if (w[0] > lo || w[w.length - 1] < hi)
      throw new Error("Spectral data does not cover the integration window");
    for (const x of w) if (x > lo && x < hi) set.add(x);
  }
  return [...set].sort((a, b) => a - b);
}
export function spectrophotometer(input: unknown) {
  const c = conditionSchema.parse(input);
  const { illuminant: lamp, observer: obs, range } = c;
  checkSeries(lamp.wavelengths, lamp.values, "Illuminant");
  for (const component of [obs.x, obs.y, obs.z])
    checkSeries(obs.wavelengths, component, "Observer");
  const baseGrid = knots(range, [lamp.wavelengths, obs.wavelengths]);
  // Each factor is piecewise linear. On an interval between knots, the product
  // of reflectance, illumination and sensitivity is cubic; two Gaussian nodes
  // integrate that cubic exactly without fixing an arbitrary wavelength step.
  function weights(grid: number[]) {
    const points: { x: number; weight: Lab }[] = [];
    for (let i = 1; i < grid.length; i++) {
      const mid = (grid[i] + grid[i - 1]) / 2,
        span = (grid[i] - grid[i - 1]) / 2;
      for (const x of [mid - span / Math.sqrt(3), mid + span / Math.sqrt(3)]) {
        const energy = span * sampleAt(lamp.wavelengths, lamp.values, x);
        const weight = [obs.x, obs.y, obs.z].map(
          (v) => energy * sampleAt(obs.wavelengths, v, x)
        ) as Lab;
        points.push({ x, weight });
      }
    }
    return points;
  }
  const base = weights(baseGrid),
    sum: Lab = [0, 0, 0];
  for (const k of base) for (let i = 0; i < 3; i++) sum[i] += k.weight[i];
  if (sum.some((x) => x <= 0))
    throw new Error("Illuminant and observer produce zero tristimulus for the reference white");
  const white = sum.map((x) => x / sum[1]) as Lab;
  let cachedAxis: readonly number[] | null = null,
    cache = base;
  function measure(s: Spectrum) {
    checkSeries(s.wavelengths, s.values, "Reflectance");
    if (
      !cachedAxis ||
      cachedAxis.length !== s.wavelengths.length ||
      !s.wavelengths.every((w, i) => w === cachedAxis![i])
    ) {
      cache = weights(knots(range, [baseGrid, s.wavelengths]));
      cachedAxis = [...s.wavelengths];
    }
    const xyz: Lab = [0, 0, 0];
    for (const k of cache) {
      const r = sampleAt(s.wavelengths, s.values, k.x);
      for (let i = 0; i < 3; i++) xyz[i] += (k.weight[i] * r) / sum[1];
    }
    return { xyz, lab: labFromXyz(xyz, white) };
  }
  return { name: c.name, range, white, measure };
}
export function spectralDifference(a: Spectrum, b: Spectrum, range?: [number, number]) {
  checkSeries(a.wavelengths, a.values, "Reference");
  checkSeries(b.wavelengths, b.values, "Measured");
  const lo = range?.[0] ?? Math.max(a.wavelengths[0], b.wavelengths[0]);
  const hi = range?.[1] ?? Math.min(a.wavelengths.at(-1)!, b.wavelengths.at(-1)!);
  const grid = knots([lo, hi], [a.wavelengths, b.wavelengths]);
  const differences = grid.map(
    (w) => sampleAt(b.wavelengths, b.values, w) - sampleAt(a.wavelengths, a.values, w)
  );
  let energy = 0,
    signed = 0,
    absolute = 0,
    worst = 0;
  const crossings: number[] = [];
  for (let i = 1; i < grid.length; i++) {
    const length = grid[i] - grid[i - 1],
      first = differences[i - 1],
      last = differences[i];
    energy += (length * (first ** 2 + first * last + last ** 2)) / 3;
    signed += (length * (first + last)) / 2;
    if (first * last < 0) {
      const offset = (length * Math.abs(first)) / (Math.abs(first) + Math.abs(last));
      crossings.push(grid[i - 1] + offset);
      absolute += (offset * Math.abs(first) + (length - offset) * Math.abs(last)) / 2;
    } else {
      absolute += (length * (Math.abs(first) + Math.abs(last))) / 2;
      if (!first && i > 1 && differences[i - 2] * last < 0) crossings.push(grid[i - 1]);
    }
    if (Math.abs(last) > Math.abs(differences[worst])) worst = i;
  }
  return {
    range: [lo, hi],
    rms: Math.sqrt(energy / (hi - lo)),
    meanDifference: signed / (hi - lo),
    meanAbsolute: absolute / (hi - lo),
    peak: { wavelength: grid[worst], difference: differences[worst] },
    crossings,
  };
}
export function compareSpectralCharts(
  reference: CgatsTable,
  measured: CgatsTable,
  conditions: unknown[]
) {
  if (!conditions.length || conditions.length > 32)
    throw new Error("Supply one to 32 viewing conditions");
  const instruments = conditions.map(spectrophotometer);
  if (new Set(instruments.map((x) => x.name)).size !== instruments.length)
    throw new Error("Viewing condition names must be unique");
  const targets = reflectanceChart(reference),
    readings = new Map(reflectanceChart(measured).map((p) => [p.id, p.spectrum]));
  if (targets.length !== readings.size) throw new Error("Spectral chart patch sets differ");
  if (!targets.length) throw new Error("Empty spectral chart");
  const patches = targets.map(({ id, spectrum }) => {
    const actual = readings.get(id);
    if (!actual) throw new Error("Missing spectral measurement " + id);
    const under = instruments.map((instrument) => {
      const target = instrument.measure(spectrum),
        result = instrument.measure(actual);
      return {
        condition: instrument.name,
        reference: target,
        measured: result,
        delta: colorDifference(target.lab, result.lab).delta,
      };
    });
    const deltas = under.map((it) => it.delta);
    return {
      id,
      spectral: spectralDifference(spectrum, actual),
      under,
      deltaRange: Math.max(...deltas) - Math.min(...deltas),
    };
  });
  return {
    conditions: instruments.map((m, i) => ({
      name: m.name,
      white: m.white,
      range: m.range,
      delta: distribution(patches.map((p) => p.under[i].delta)),
    })),
    patches,
    deltaRange: distribution(patches.map((p) => p.deltaRange)),
    spectralRms: distribution(patches.map((p) => p.spectral.rms)),
  };
}
