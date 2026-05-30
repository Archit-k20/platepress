import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { PDFDocument } from "pdf-lib";
import { planJob } from "../src/plan.js";
import { pt } from "../src/geometry.js";
import {
  bookBlock,
  coverLayout,
  coverProof,
  dieDrawing,
  signatureTag,
  readSignatureTag,
  collatingMarks,
  inspectGather,
  renderMarkedSignatures,
  renderCover,
} from "../src/binding/index.js";

const example = (file: string) => readFileSync(new URL("../examples/" + file, import.meta.url));
const json = (s: string) => JSON.parse(example(s).toString());
const job = () => json("fold-check/job.json"),
  materials = () => json("binding/materials.json"),
  caseSpec = () => json("binding/case.json");
const plan = planJob(job()),
  block = () => bookBlock(plan, materials());
const flip = (s: string, i: number) => s.slice(0, i) + (s[i] === "1" ? "0" : "1") + s.slice(i + 1);
describe("book block and case", () => {
  it("counts two leaves per folded sheet and separately accounts for pasted inserts", () => {
    const b = block();
    expect(b.leaves).toBe(10);
    expect(b.paper.map((p) => p.leaves)).toEqual([6, 4]);
    expect(b.massMilligrams).toBe(16800);
    expect(b.bulk).toEqual({ minimum: 1315, nominal: 1396, maximum: 1490 });
    expect(b.spine).toEqual({ minimum: 1410, nominal: 1490, maximum: 1590 });
  });
  it("uses an observed dummy while retaining the calculated gauge for review", () => {
    const s = materials();
    s.measured = { minimum: 1621, nominal: 1662, maximum: 1698 };
    expect(bookBlock(plan, s)).toMatchObject({
      basis: "measured",
      spine: { minimum: 1620, nominal: 1660, maximum: 1700 },
    });
    s.measured.minimum = 2000;
    expect(() => bookBlock(plan, s)).toThrow(/reversed/);
    s.inserts[0].width += 100;
    expect(() => bookBlock(plan, s)).toThrow(/exceeds trimmed/);
  });
  it("lines up board edges, hinges, turn-ins and protective corner material", () => {
    const result = coverLayout(block(), caseSpec());
    expect(result.cutPath).toHaveLength(8);
    expect(result.trim.height).toBe(174000);
    expect(result.panels[0].box).toMatchObject({
      x: 18000,
      y: 18000,
      width: 100500,
      height: 144000,
    });
    expect(result.guides.filter((g) => g.kind === "board")).toHaveLength(12);
    expect(coverProof({ ...result, job: "<proof>" })).toContain("&lt;proof&gt;");
    expect(() => coverLayout(block(), { ...caseSpec(), cornerKeep: 100 })).toThrow(/Corner/);
  });
  it("mirrors a right-bound cover and keeps spine type out of hinges", () => {
    const spec = { kind: "paperback", flapFront: 30000, backShort: 5000, hinge: 5000, safe: 1000 };
    const a = coverLayout(block(), spec),
      b = coverLayout(block(), { ...spec, direction: "right" });
    expect(b.panels.map((p) => p.id)).toEqual(a.panels.map((p) => p.id).reverse());
    for (const p of a.panels) {
      const m = b.panels.find((q) => q.id === p.id)!;
      expect(m.box.x).toBe(a.sheet.width - p.box.x - p.box.width);
      if (p.safe) expect(m.safe!.x).toBe(a.sheet.width - p.safe.x - p.safe.width);
    }
    expect(a.warnings).toContain("No safe artwork area for spine");
  });
  it("builds jacket flaps around board thickness and glues a belly band at one seam", () => {
    const b = block();
    const jacket = coverLayout(b, {
      kind: "jacket",
      board: 2000,
      frontFlap: 40000,
      backFlap: 35000,
      squareHead: 2000,
      squareFoot: 2000,
      squareFore: 1000,
      turnAllowance: 500,
    });
    expect(jacket.spine).toBe(b.spine.nominal + 4000);
    expect(jacket.panels.find((p) => p.id === "front")!.box.width).toBe(103000);
    const band = coverLayout(b, { kind: "band", height: 30000, overlap: 15000 });
    expect(band.guides.filter((g) => g.kind === "glue")).toHaveLength(1);
    expect(band.trim.width).toBe(215000 + 2 * b.spine.nominal);
  });
  it("emits cut-size PDF boxes, and a separately printable duplex composition", async () => {
    const d = coverLayout(block(), caseSpec());
    const proof = await PDFDocument.load(await dieDrawing(d));
    expect(proof.getPage(0).getTrimBox().width).toBeCloseTo(pt(d.trim.width), 7);
    const src = job().sources[0],
      input = {
        sources: [{ id: src.id, sha256: src.sha256, file: src.file }],
        outside: [{ target: "front", source: src.id, page: 1 }],
        inside: [{ target: "back", source: src.id, page: 2 }],
      };
    let loaded = 0;
    const doc = await PDFDocument.load(
      await renderCover(d, input, async (name) => {
        loaded++;
        return example("fold-check/" + name);
      })
    );
    expect(loaded).toBe(1);
    expect(doc.getPageCount()).toBe(2);
    expect(doc.getPage(0).getMediaBox().width).toBeCloseTo(pt(d.sheet.width));
    await expect(renderCover(d, input, async () => Buffer.from("bad"))).rejects.toThrow(/digest/);
  });
});
describe("collation inspection", () => {
  it("recovers every singly damaged payload cell in either scan orientation", () => {
    for (const id of [1, 2, 17, 129, 2048, 65535]) {
      const tag = signatureTag(id);
      for (let pos = 6; pos < 28; pos++) {
        const bad = flip(tag, pos);
        expect(readSignatureTag(bad)).toEqual({
          ok: true,
          signature: id,
          orientation: "forward",
          correctedCell: pos,
        });
        expect(readSignatureTag([...bad].reverse().join(""))).toMatchObject({
          ok: true,
          signature: id,
          orientation: "reversed",
          correctedCell: tag.length - 1 - pos,
        });
      }
      expect(readSignatureTag(flip(flip(tag, 11), 18))).toEqual({
        ok: false,
        reason: "uncorrectable",
      });
      expect(readSignatureTag(flip(tag, 0))).toEqual({ ok: false, reason: "guard" });
    }
  });
  it("draws marks only on outside forms and keeps them inside trim height", async () => {
    const j = job();
    j.stocks[0].maxSheets = 2;
    const p = planJob(j),
      spec = json("binding/marks.json"),
      folds = collatingMarks(p, spec);
    expect(folds.marks.map((m) => m.frontPage)).toEqual(
      p.sheets.map((s, i) => (s.depth === 0 ? 2 * i + 1 : null)).filter(Boolean)
    );
    const bytes = await renderMarkedSignatures(j, spec, async (s) =>
      example("fold-check/" + s.file)
    );
    expect((await PDFDocument.load(bytes)).getPageCount()).toBe(p.sheets.length * 2);
    expect(() => collatingMarks(p, { ...spec, steps: 128 })).toThrow(/do not fit/);
  });
  it("isolates a displaced signature, a repeated pickup and an omitted gathering", () => {
    const j = job();
    j.stocks[0].maxSheets = 1;
    j.sections[0].ranges.push({ first: 1, last: 12 });
    const p = planJob(j),
      c = { fingerprint: p.fingerprint, sequence: [1, 4, 2, 3, 3, 6].map(signatureTag) };
    const r = inspectGather(p, c);
    expect(r.aligned).toBe(4);
    expect(r.issues.map((i) => [i.kind, i.signature])).toEqual([
      ["duplicate", 3],
      ["out-of-sequence", 4],
      ["missing", 5],
    ]);
    const descending = p.signatures.map((s) => signatureTag(s.number)).reverse();
    expect(inspectGather(p, { ...c, order: "descending", sequence: descending }).passed).toBe(true);
    expect(() => inspectGather(p, { ...c, fingerprint: "old" })).toThrow(/fingerprint/);
  });
});
