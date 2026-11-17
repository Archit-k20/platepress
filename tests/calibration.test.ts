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
  });
  expect(fit.reasons).toContain("coverage");
  expect(() => c.calibrate(spec, { ...data, measurements: data.measurements.slice(0, 3) })).toThrow(
    /Collinear/
  );
});
it("keeps translation and similarity constrained to their physical modes", () => {
  const m = { a: 0.99, b: 0.02, c: -0.02, d: 0.99, tx: 3, ty: 4 };
  const fit = c.calibrate(spec, { ...sample(m), options: { mode: "similarity" } });
  expect(fit.forward.a).toBeCloseTo(0.99);
  expect(fit.forward.c).toBeCloseTo(-0.02);
  const t = c.calibrate(spec, {
    ...sample({ ...original, a: 1, b: 0, c: 0, d: 1 }),
    options: { mode: "translation" },
  });
  expect(t.forward).toEqual({ a: 1, b: 0, c: 0, d: 1, tx: 120, ty: -300 });
});
it("rejects stale targets, duplicate marks and duplicated face corrections", async () => {
  expect(() => c.calibrate(spec, { ...sample(), fingerprint: "old" })).toThrow(/different target/);
  const d = sample();
  expect(() =>
    c.calibrate(spec, { ...d, measurements: [...d.measurements, d.measurements[0]] })
  ).toThrow(/Duplicate/);
  await expect(c.compensatePdf(new Uint8Array(), spec, [d, d])).rejects.toThrow(/Duplicate face/);
});
it("relates two proofs in device space and compensates an actual duplex PDF", async () => {
  const bytes = await c.renderRegistrationTarget(spec);
  const atOrigin = { a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0 };
  const drift = c.compareRegistration(spec, sample(atOrigin), sample());
  expect(drift.motion.tx).toBeCloseTo(original.tx);
  expect(drift.change.max).toBeGreaterThan(100);
  const output = await PDFDocument.load(await c.compensatePdf(bytes, spec, [sample()]));
  expect(output.getPageCount()).toBe(2);
  expect(output.getPage(0).getMediaBox()).toEqual(output.getPage(1).getMediaBox());
});
it("decodes ASCII, 8-bit and 16-bit graymaps without discarding dark whitespace-valued pixels", () => {
  const text = (s: string) => Buffer.from(s, "ascii");
  expect([...c.parsePgm(text("P2\n# page\n2 1 15\n0 15\n")).pixels]).toEqual([0, 255]);
  expect([
    ...c.parsePgm(Buffer.concat([text("P5\n2 1\n255\n"), Buffer.from([10, 32])])).pixels,
  ]).toEqual([10, 32]);
  expect([
    ...c.parsePgm(Buffer.concat([text("P5\n2 1\n1023\r\n"), Buffer.from([0, 0, 3, 255])])).pixels,
  ]).toEqual([0, 255]);
  expect(() => c.parsePgm(text("P2 1 1 2 3"))).toThrow(/exceeds/);
  expect(() => c.parsePgm(text("P5 1 1 255\n"))).toThrow(/length/);
});
it("measures cropped scanner coordinates using pixel centres and reports a missing mark", () => {
  const s = { ...spec, width: 200, height: 120, margin: 20, radius: 3, rows: 2, columns: 3 };
  const t = c.registrationTarget(s);
  const pixels = Buffer.alloc(200 * 120, 255);
  for (const p of t.marks.slice(1)) {
    for (let y = 0; y < 120; y++)
      for (let x = 0; x < 200; x++) {
        if (Math.hypot(x + 0.5 - (p.x + 2), 120 - y - 0.5 - (p.y - 1)) <= 3)
          pixels[y * 200 + x] = 0;
      }
  }
  const pgm = Buffer.concat([Buffer.from("P5\n200 120\n255\n"), pixels]);
  const read = c.measureScan(s, pgm, { face: "front", searchRadius: 6 });
  expect(read.missed).toEqual([{ id: "R1C1", reason: "missing" }]);
  const fit = c.calibrate(s, { ...read.sample, options: { mode: "translation" } });
  expect(fit.forward.tx).toBe(2);
  expect(fit.forward.ty).toBe(-1);
});
