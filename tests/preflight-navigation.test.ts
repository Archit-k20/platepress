import { PDFDocument, PDFName, PDFString } from "pdf-lib";
import { expect, it } from "vitest";
import { inspectNavigation, inspectFields, inspectLayers } from "../src/preflight/index.js";
it("resolves linked named destinations and preserves explicit XYZ null coordinates", async () => {
  const pdf = await PDFDocument.create(),
    a = pdf.addPage([120, 160]),
    b = pdf.addPage([120, 160]),
    c = pdf.context;
  const dest = c.obj([b.ref, PDFName.of("XYZ"), null, 40, null]);
  pdf.catalog.set(
    PDFName.of("Names"),
    c.obj({
      Dests: {
        Kids: [c.register(c.obj({ Names: [PDFString.of("Appendix"), c.obj({ D: dest })] }))],
      },
    })
  );
  const outlines = c.register(c.obj({ Type: "Outlines" }));
  const first = c.register(
    c.obj({
      Title: PDFString.of("Read the appendix"),
      Parent: outlines,
      Dest: PDFString.of("Appendix"),
    })
  );
  c.lookup(outlines).set(PDFName.of("First"), first);
  c.lookup(outlines).set(PDFName.of("Last"), first);
  pdf.catalog.set(PDFName.of("Outlines"), outlines);
  a.node.set(
    PDFName.of("Annots"),
    c.obj([
      c.register(c.obj({ Subtype: "Link", Rect: [5, 5, 12, 15], Dest: PDFString.of("Appendix") })),
      c.register(
        c.obj({
          Subtype: "Link",
          Rect: [2, 2, 5, 8],
          A: { S: "GoToR", F: PDFString.of("insert.pdf"), D: [0, PDFName.of("Fit")] },
        })
      ),
      c.register(c.obj({ Subtype: "Link", Dest: PDFString.of("Missing") })),
    ])
  );
  const result = await inspectNavigation(await pdf.save());
  expect(result.outlines[0]).toMatchObject({
    title: "Read the appendix",
    destination: { page: 2, label: "2", fit: "XYZ", coordinates: [null, 40, null] },
  });
  expect(result.links[1].destination).toMatchObject({
    kind: "remote",
    target: "insert.pdf",
    page: 1,
  });
  expect(result.issues).toEqual([
    { path: "page/1/annotation/3", message: "Unknown named destination" },
  ]);
});
it("retains visible AcroForm widget appearances and detects required, invalid choice and orphan widgets", async () => {
  const pdf = await PDFDocument.create(),
    pg = pdf.addPage([100, 200]),
    c = pdf.context;
  const choice = c.register(
    c.obj({
      FT: "Ch",
      T: PDFString.of("Stock"),
      V: PDFString.of("Gloss"),
      Opt: [PDFString.of("Matte")],
