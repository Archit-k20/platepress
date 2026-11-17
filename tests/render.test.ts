import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { describe, expect, it, vi } from "vitest";
import { PDFDocument, PDFName, PDFNumber, degrees } from "pdf-lib";
import { inspectPdf, planJob, renderJob } from "../src/index.js";
import { placeArtwork } from "../src/geometry.js";
import { job } from "./jobs.js";

const targetDir = new URL("../examples/fold-check/", import.meta.url);
const loadTarget = () => readFile(new URL("target.pdf", targetDir));
async function target() {
  return JSON.parse(await readFile(new URL("job.json", targetDir), "utf8"));
}
const rect = { x: 5, y: 10, width: 100, height: 200, shiftX: 0, turn: 0 };
describe("artwork placement in PDF points", () => {
  it.each([
    [0, 0, 5, 10],
    [90, 270, 5, 210],
    [180, 180, 105, 210],
    [270, 90, 105, 10],
  ])("positions a PDF rotated clockwise by %i degrees", (rot, degrees, x, y) => {
    const swapped = rot % 180 !== 0;
    expect(
      placeArtwork(
        { width: swapped ? 200 : 100, height: swapped ? 100 : 200, rotation: rot },
        rect,
        "exact"
      )
    ).toEqual({ degrees, x, y, scale: 1 });
  });
  it("combines source rotation and the half-turn on a back face", () => {
    expect(
      placeArtwork(
        { width: 200, height: 100, rotation: 90 },
        { ...rect, shiftX: 2, turn: 180 },
        "exact"
      )
    ).toEqual({ degrees: 90, scale: 1, x: 107, y: 10 });
  });
  it("centres aspect-preserving fits and applies creep in physical space", () => {
    const src = { width: 200, height: 200, rotation: 0 };
    expect(placeArtwork(src, { ...rect, shiftX: -5 }, "contain")).toEqual({
      x: 0,
      y: 60,
      scale: 0.5,
      degrees: 0,
    });
    expect(placeArtwork(src, rect, "cover")).toEqual({ x: -45, y: 10, scale: 1, degrees: 0 });
    expect(() => placeArtwork(src, rect, "exact")).toThrow(/trim/);
  });
});
it("renders three duplex sheets and opens a repeated source only once per run", async () => {
  const load = vi.fn(loadTarget);
  const bytes = await renderJob(await target(), load);
  const out = await PDFDocument.load(bytes);
  expect(out.getPages()).toHaveLength(6);
  expect(out.getPage(0).getWidth()).toBeCloseTo((210 * 72) / 25.4);
  expect(load).toHaveBeenCalledTimes(1);
  expect(await renderJob(await target(), loadTarget)).toEqual(bytes);
});
it("renders only selected faces and verifies the digest and declared page count", async () => {
  const j = await target();
  const plan = planJob(j);
  const selection = { fingerprint: plan.fingerprint, sheets: [plan.sheets[1].id] };
  const one = await PDFDocument.load(await renderJob(j, loadTarget, selection));
  expect(one.getPageCount()).toBe(2);
  await expect(renderJob(j, async () => new Uint8Array())).rejects.toThrow(/digest mismatch/);
  j.sources[0].pages++;
  await expect(renderJob(j, loadTarget)).rejects.toThrow(/page count mismatch/);
});
it("handles an empty source page, mixed trim boxes and rotations", async () => {
  const src = await PDFDocument.create();
  const a = src.addPage([100, 200]);
  a.setTrimBox(10, 20, 70, 140);
  const b = src.addPage([200, 100]);
  b.setRotation(degrees(90));
  b.drawText("inside");
  const bytes = await src.save();
  const j = job(2);
  const inspected = await inspectPdf(bytes);
  expect(inspected.spans).toEqual([
    { first: 1, last: 1, widthPt: 70, heightPt: 140, rotation: 0 },
    { first: 2, last: 2, widthPt: 200, heightPt: 100, rotation: 90 },
  ]);
  j.sources[0].sha256 = inspected.sha256;
  j.fit = "contain";
  expect((await PDFDocument.load(await renderJob(j, async () => bytes))).getPageCount()).toBe(2);
});
it("detects printable annotations and non-default PDF user units before emitting output", async () => {
  for (const issue of ["annotation", "unit"]) {
    const src = await PDFDocument.create();
    const p = src.addPage([100, 100]);
    if (issue === "unit") p.node.set(PDFName.of("UserUnit"), PDFNumber.of(2));
    else
      p.node.set(
        PDFName.of("Annots"),
        src.context.obj([src.context.obj({ Type: "Annot", Subtype: "Text", F: 4 })])
      );
    const bytes = await src.save();
    const j = job(1);
    j.sources[0].sha256 = createHash("sha256").update(bytes).digest("hex");
    j.fit = "contain";
    await expect(renderJob(j, async () => bytes)).rejects.toThrow(
      issue === "unit" ? /UserUnit/ : /annotations/
    );
  }
});
