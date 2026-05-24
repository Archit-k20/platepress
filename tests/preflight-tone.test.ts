import { expect, it } from "vitest";
import {
  apparentTone,
  calibrateToneRamps,
  monotoneToneFit,
  toneResponse,
  verifyToneRamps,
  type CgatsTable,
} from "../src/preflight/index.js";
function optical(effective: number, paper: number, solid: number, n = 1) {
  return paper - n * Math.log10(1 - (effective / 100) * (1 - 10 ** (-(solid - paper) / n)));
}
function run(points: [number, number][], paper = 0.08, solid = 1.38): CgatsTable {
  return {
    identifier: "CTI3",
    properties: {},
    keywords: [],
    fields: ["SAMPLE_ID", "C", "M", "D_C"],
    rows: points.map(([t, e], i) => [
      "patch" + i,
      String(t),
      "0",
      String(optical(e, paper, solid)),
    ]),
  };
}
const config = {
  channels: [{ name: "Cyan", tintField: "C", densityField: "D_C", zeroFields: ["M"] }],
  steps: [0, 25, 50, 75, 100],
};
it("calculates density-based apparent area under a supplied n factor and substrate", () => {
  for (const n of [1, 1.7])
    for (const v of [0, 1, 50, 100])
      expect(apparentTone(optical(v, 0.08, 1.38, n), 0.08, 1.38, n)).toBeCloseTo(v, 8);
  expect(() => apparentTone(0.2, 1, 1)).toThrow(/contrast/);
});
it("weights a noisy monotone fit by replicate count and exposes ambiguous plateaus", () => {
  const fit = monotoneToneFit(
    [
      [0, 0, 1],
      [25, 45, 1],
      [50, 35, 3],
      [100, 100, 1],
    ].map(([input, observed, weight]) => ({ input, observed, weight }))
  );
  expect(fit.map((x) => x.fitted)).toEqual([0, 37.5, 37.5, 100]);
  const response = toneResponse(fit);
  expect(response.invert(37.5)).toEqual({ input: 37.5, interval: [25, 50] });
  expect(response.invert(37.5, "low").input).toBe(25);
  expect(response.invert(37.5, "high").input).toBe(50);
  expect(response.at(75)).toBe(68.75);
});
it("isolates a channel, includes repeat evidence and predicts an inverse correction at an interpolated tone", () => {
  const table = run([
    [0, 0],
    [25, 40],
    [25, 42],
    [50, 65],
    [75, 85],
    [100, 100],
  ]);
  table.rows.push(["overprint", "50", "25", "0.9"]);
  const calibration = calibrateToneRamps(table, config).channels[0];
  expect(calibration.groups).toHaveLength(5);
  expect(calibration.groups[1].count).toBe(2);
  expect(calibration.compensation[2].plate).toBeLessThan(50);
  expect(calibration.compensation[2].predicted).toBeCloseTo(50);
  expect(calibration.readings).toHaveLength(6);
});
it("grades independent trial measurements rather than treating an inverted model as a measured result", () => {
  const before = run([
    [0, 0],
    [25, 40],
    [50, 65],
    [75, 85],
    [100, 100],
  ]);
  const trial = run(
    [
      [0, 0],
      [25, 26],
      [50, 51],
      [75, 75],
      [100, 100],
    ],
    0.09,
    1.41
  );
  const proof = verifyToneRamps(before, trial, config).channels[0];
  expect(proof.trialAbsoluteError.max).toBeCloseTo(1, 8);
  expect(proof.steps[2].improvement).toBeCloseTo(14);
  expect(proof.paperDensityShift).toBeCloseTo(0.01);
});
it("rejects incomplete ramps, nonmonotone aims and weak solid contrast", () => {
  const base = run([
    [0, 0],
    [50, 70],
    [100, 100],
  ]);
  expect(() =>
    calibrateToneRamps(
      run([
        [0, 0],
        [50, 65],
      ]),
      config
    )
  ).toThrow(/paper, solid/);
  expect(() => calibrateToneRamps(base, { ...config, minimumSolidContrast: 2 })).toThrow(
    /contrast/
  );
  expect(() =>
    calibrateToneRamps(base, {
      channels: [
        {
          ...config.channels[0],
          target: [
            { nominal: 0, desired: 0 },
            { nominal: 10, desired: 45 },
            { nominal: 80, desired: 35 },
            { nominal: 100, desired: 100 },
          ],
        },
      ],
    })
  ).toThrow(/nondecreasing/);
});
