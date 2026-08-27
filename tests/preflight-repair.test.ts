import { createHash } from "node:crypto";
import { PDFDocument, PDFName, PDFNumber } from "pdf-lib";
import { expect, it } from "vitest";
import {
  inspectPageLabels,
  selectPhysicalPages,
  expandLabels,
  pageNumber,
  applyPdfRepair,
  previewPdfRepair,
} from "../src/preflight/index.js";

async function workbook() {
  const pdf = await PDFDocument.create({ updateMetadata: false });
  for (let i = 0; i < 5; i++) pdf.addPage([200, 300]);
  const page = pdf.getPage(0),
    c = pdf.context;
  page.node.set(PDFName.of("UserUnit"), PDFNumber.of(2));
  page.node.set(
    PDFName.of("Annots"),
    c.obj([
      c.register(c.obj({ Type: "Annot", Subtype: "Text", F: 4 })),
      c.register(c.obj({ Type: "Annot", Subtype: "Link", F: 0 })),
      c.register(c.obj({ Type: "Annot", Subtype: "Stamp", F: 0 })),
    ])
  );
  const group = c.register(c.obj({ Nums: [0, c.obj({ S: "r" }), 2, c.obj({ S: "D" })] }));
  pdf.catalog.set(PDFName.of("PageLabels"), c.obj({ Kids: [group] }));
  const bytes = await pdf.save();
  return { bytes, sourceDigest: createHash("sha256").update(bytes).digest("hex") };
}
it("expands numbered ranges read through indirect number-tree children", async () => {
  const inv = await inspectPageLabels((await workbook()).bytes);
  expect(inv.pages.map((p) => p.label)).toEqual(["i", "ii", "1", "2", "3"]);
  expect(
    selectPhysicalPages(inv, {
      segments: [{ first: { fromEnd: 1 }, last: { label: "i" }, parity: "odd" }],
    })
  ).toEqual([5, 3, 1]);
  expect(pageNumber(27, "A")).toBe("AA");
  expect(pageNumber(28, "A")).toBe("BB");
  expect(pageNumber(944, "r")).toBe("cmxliv");
});
it("requires explicit occurrence when labels are ambiguous", () => {
  const pages = expandLabels([{ first: 1, prefix: "photo", style: "", start: 1 }], 3),
    inv = { pages, ranges: [], warnings: [] };
  expect(() => selectPhysicalPages(inv, { segments: [{ first: { label: "photo" } }] })).toThrow(
    /Ambiguous/
  );
  const segments = [{ first: { label: "photo", occurrence: 2 } }, { first: 1, last: 3 }];
  expect(selectPhysicalPages(inv, { segments, duplicates: "keep" })).toEqual([2, 1, 2, 3]);
  expect(selectPhysicalPages(inv, { segments, order: "document" })).toEqual([1, 2, 3]);
  expect(() => selectPhysicalPages(inv, { segments, duplicates: "reject" })).toThrow(/Repeated/);
  expect(() => selectPhysicalPages(inv, { segments: [{ first: 1, parity: "even" }] })).toThrow(
    /no physical pages/
  );
});
it("plans cumulative box edits in physical points and applies the changes to exactly the selected pages", async () => {
  const { bytes, sourceDigest } = await workbook(),
    pages = { segments: [{ first: { label: "i" } }] };
  const spec = {
    version: 1,
    sourceDigest,
    operations: [
      {
        op: "box",
        pages,
        target: "crop",
