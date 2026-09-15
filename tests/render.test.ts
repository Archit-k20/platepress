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
