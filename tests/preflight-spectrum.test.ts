import { expect, it } from "vitest";
import {
  compareSpectralCharts,
  reflectanceChart,
  spectralDifference,
  resampleSpectrum,
  spectrophotometer,
  type CgatsTable,
  type Spectrum,
} from "../src/preflight/index.js";
const flat = {
  name: "flat",
  range: [400, 600],
  illuminant: { wavelengths: [400, 600], values: [1, 1] },
  observer: { wavelengths: [400, 600], x: [1, 1], y: [1, 1], z: [1, 1] },
};
const spectrum = (values: number[]): Spectrum => ({
  wavelengths: values.map((_, i) => 400 + (200 * i) / (values.length - 1)),
  values,
});
const chart = (rows: string[][]): CgatsTable => ({
  identifier: "CTI3",
  keywords: [],
  fields: ["SAMPLE_ID", "SPEC_600", "SPEC_400", "SPEC_500"],
  properties: {},
  rows,
});
it("reads named wavelengths independently of field order and preserves supra-white reflectance", () => {
  const patch = reflectanceChart(chart([["White", "101", "90", "100"]]))[0];
  expect(patch.spectrum).toEqual({ wavelengths: [400, 500, 600], values: [0.9, 1, 1.01] });
  expect(resampleSpectrum(patch.spectrum, [450, 550]).values[0]).toBeCloseTo(0.95);
  expect(() => resampleSpectrum(patch.spectrum, [350, 550])).toThrow(/extrapolation/);
  expect(() => reflectanceChart({ ...chart([]), properties: { SPECTRAL_BANDS: ["4"] } })).toThrow(
    /count/
  );
});
it("integrates the piecewise cubic product of observer, SPD and reflectance analytically", () => {
  const m = spectrophotometer({
    ...flat,
    illuminant: { wavelengths: [400, 600], values: [0, 1] },
    observer: { ...flat.observer, x: [0, 1] },
  });
  expect(m.white[0]).toBeCloseTo(2 / 3);
  const sample = m.measure(spectrum([0, 1]));
  expect(sample.xyz[0]).toBeCloseTo(0.5);
  expect(sample.xyz[1]).toBeCloseTo(2 / 3);
  expect(m.measure(spectrum([1, 1])).lab[0]).toBeCloseTo(100);
  expect(m.measure(spectrum([1, 1])).lab[1]).toBeCloseTo(0);
});
it("rejects uncovered integration windows and zero-power reference lamps", () => {
  expect(() => spectrophotometer({ ...flat, range: [380, 620] })).toThrow(/cover/);
  expect(() =>
    spectrophotometer({ ...flat, illuminant: { wavelengths: [400, 600], values: [0, 0] } })
  ).toThrow(/zero/);
  expect(() =>
    spectrophotometer(flat).measure({ wavelengths: [410, 620], values: [1, 1] })
  ).toThrow(/cover/);
});
it("measures spectral agreement, signed crossings and a change of viewing condition", () => {
  const diff = spectralDifference(spectrum([0, 1]), spectrum([1, 0]));
  expect(diff).toMatchObject({
    crossings: [500],
    meanDifference: 0,
    meanAbsolute: 0.5,
    peak: { wavelength: 400, difference: 1 },
  });
  expect(diff.rms).toBeCloseTo(Math.sqrt(1 / 3));
  const a = chart([["ink", "100", "0", "50"]]),
    b = chart([["ink", "0", "100", "50"]]);
  const result = compareSpectralCharts(a, b, [
    flat,
    { ...flat, name: "blue illumination", illuminant: { wavelengths: [400, 600], values: [1, 0] } },
  ]);
  expect(result.patches[0].under[0].delta).toBeCloseTo(0);
  expect(result.patches[0].under[1].delta).toBeGreaterThan(1);
  expect(result.deltaRange.mean).toBeCloseTo(result.patches[0].under[1].delta);
});
