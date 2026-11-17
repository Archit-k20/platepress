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
        shape: { kind: "inset", from: "media", edges: { top: 8, left: 8, right: 8, bottom: 8 } },
      },
      { op: "box", pages, target: "trim", shape: { kind: "copy", from: "crop" } },
      {
        op: "box",
        pages,
        target: "trim",
        shape: { kind: "copy", from: "media" },
        onlyIfMissing: true,
      },
      { op: "rotate", quarterTurns: -1, pages },
      { op: "drop-annotations", match: "links", pages },
      { op: "drop-annotations", match: "nonprinting", pages },
    ],
  };
  const preview = await previewPdfRepair(bytes, spec),
    result = await applyPdfRepair(bytes, spec);
  expect(result.plan).toEqual(preview);
  expect(preview).toMatchObject({ pages: [1], unchangedOperations: 1 });
  expect(preview.changes.filter((it) => it.kind === "drop-annotations")).toMatchObject([
    { removedOriginalIndices: [1] },
    { removedOriginalIndices: [2] },
  ]);
  const doc = await PDFDocument.load(result.bytes),
    first = doc.getPage(0);
  expect(first.getTrimBox()).toEqual({ x: 4, y: 4, width: 192, height: 292 });
  expect(first.getRotation().angle).toBe(270);
  expect(first.node.Annots()?.size()).toBe(1);
  expect(doc.getPage(1).getTrimBox()).toEqual({ x: 0, y: 0, width: 200, height: 300 });
});
it("can select newly assigned labels in the same repair transaction", async () => {
  const { bytes, sourceDigest } = await workbook();
  const recipe = {
    version: 1,
    sourceDigest,
    operations: [
      { op: "labels", ranges: [{ first: 2, prefix: "Plate ", style: "A" }] },
      { op: "rotate", quarterTurns: 1, pages: { segments: [{ first: { label: "Plate B" } }] } },
    ],
  };
  const repaired = await applyPdfRepair(bytes, recipe);
  expect((await inspectPageLabels(repaired.bytes)).pages.map((p) => p.label)).toEqual([
    "1",
    "Plate A",
    "Plate B",
    "Plate C",
    "Plate D",
  ]);
  expect((await PDFDocument.load(repaired.bytes)).getPage(2).getRotation().angle).toBe(90);
  await expect(applyPdfRepair(repaired.bytes, recipe)).rejects.toThrow(/revision/);
});
it("preserves original bytes for a no-op and rejects geometrically invalid edits during preview", async () => {
  const { bytes, sourceDigest } = await workbook();
  const noOp = await applyPdfRepair(bytes, {
    version: 1,
    sourceDigest,
    operations: [{ op: "rotate", quarterTurns: 0 }],
  });
  expect(noOp.bytes).toEqual(bytes);
  const operation = {
    op: "box",
    target: "bleed",
    shape: { kind: "exact", bounds: { left: -1, bottom: 0, right: 99, top: 200 } },
  };
  await expect(
    previewPdfRepair(bytes, { version: 1, sourceDigest, operations: [operation] })
  ).rejects.toThrow(/outside/);
  const clamped = await previewPdfRepair(bytes, {
    version: 1,
    sourceDigest,
    operations: [{ ...operation, clipToMedia: true }],
  });
  expect(clamped.changes[0]).toMatchObject({ after: { left: 0 } });
});
it("reapplies label ranges with an omitted first range as a byte-identical no-op", async () => {
  const { bytes, sourceDigest } = await workbook();
  const operations = [{ op: "labels", ranges: [{ first: 2, style: "A", prefix: "Plate " }] }];
  const first = await applyPdfRepair(bytes, { version: 1, sourceDigest, operations });
  const second = await applyPdfRepair(first.bytes, {
    version: 1,
    sourceDigest: createHash("sha256").update(first.bytes).digest("hex"),
    operations,
  });
  expect(second.plan.changes).toEqual([]);
  expect(second.bytes).toEqual(first.bytes);
});
it("permits replacing a malformed rotation while rejecting composition with it", async () => {
  const pdf = await PDFDocument.create(),
    pg = pdf.addPage([100, 200]);
  pg.node.set(PDFName.of("Rotate"), PDFNumber.of(45));
  const bytes = await pdf.save(),
    sourceDigest = createHash("sha256").update(bytes).digest("hex");
  const operation = { op: "rotate", quarterTurns: 1 };
  await expect(
    previewPdfRepair(bytes, { version: 1, sourceDigest, operations: [operation] })
  ).rejects.toThrow(/non-orthogonal/);
  expect(
    (
      await previewPdfRepair(bytes, {
        version: 1,
        sourceDigest,
        operations: [{ ...operation, mode: "set" }],
      })
    ).changes
  ).toMatchObject([{ before: 45, after: 90 }]);
});
