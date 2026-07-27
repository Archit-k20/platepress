import { PDFDocument } from "pdf-lib";
import { expect, it } from "vitest";
import { calibration as c } from "../src/index.js";
const spec = {
  version: 1,
  id: "K1",
  width: 200000,
  height: 100000,
  rows: 3,
  columns: 4,
  margin: 10000,
  radius: 1000,
  duplex: true,
};
const target = c.registrationTarget(spec);
const original = { a: 1.002, b: 0.003, c: -0.001, d: 0.998, tx: 120, ty: -300 };
function sample(m = original) {
  return {
    fingerprint: target.fingerprint,
    face: "front",
    measurements: target.marks.map((p) => ({ id: p.id, ...c.project(m, p) })),
  };
}
it("recovers a coupled scale, skew and translation over the full target", () => {
  const fit = c.calibrate(spec, sample());
  for (const k of Object.keys(original) as (keyof typeof original)[])
    expect(fit.forward[k]).toBeCloseTo(original[k], 8);
  expect(fit.accepted).toBe(true);
  expect(fit.coverage).toBeCloseTo(1);
  for (const p of target.marks) {
    const recovered = c.project(fit.correction, c.project(original, p));
    expect(recovered.x).toBeCloseTo(p.x, 7);
    expect(recovered.y).toBeCloseTo(p.y, 7);
  }
});
it("reports an outlier and uses a bounded consensus fit independent of input order", () => {
  const data = sample();
  data.measurements[0].x += 5000;
  const options = { rejectDistance: 25, minCoverage: 0.7 };
  const fit = c.calibrate(spec, { ...data, options });
  expect(fit.residuals.filter((r) => !r.used).map((r) => r.id)).toEqual(["R1C1"]);
  expect(fit.accepted).toBe(true);
  expect(
    c.calibrate(spec, { ...data, measurements: data.measurements.reverse(), options })
  ).toEqual(fit);
});
it("rejects a physically reflected or excessive correction and flags poor coverage", () => {
  const mirror = c.calibrate(spec, sample({ a: -1, b: 0, c: 0, d: 1, tx: spec.width, ty: 0 }));
  expect(mirror.reasons).toEqual(expect.arrayContaining(["reflected", "travel"]));
  const data = sample();
  const fit = c.calibrate(spec, {
    ...data,
    measurements: data.measurements.slice(0, 5),
    options: { minCoverage: 0.99 },
