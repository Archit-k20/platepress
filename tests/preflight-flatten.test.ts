import { createHash } from "node:crypto";
import { PDFDocument, PDFName, PDFString } from "pdf-lib";
import { expect, it } from "vitest";
import {
  analyzePdf,
  flattenAnnotations,
  inspectFields,
  previewAnnotationFlatten,
} from "../src/preflight/index.js";
const recipe = (bytes: Uint8Array) => ({
  sourceDigest: createHash("sha256").update(bytes).digest("hex"),
});
async function stampFile() {
  const pdf = await PDFDocument.create({ updateMetadata: false }),
    page = pdf.addPage([220, 220]),
    c = pdf.context;
  // Deliberately leave a live translated CTM in the original content.
  page.node.set(PDFName.of("Contents"), c.register(c.flateStream("1 0 0 1 100 100 cm")));
  const appearance = c.register(
    c.flateStream("0 0 2 1 re f", {
      Type: "XObject",
      Subtype: "Form",
      BBox: [0, 0, 2, 1],
      Matrix: [0, 1, -1, 0, 2, 0],
    })
  );
  const annot = c.register(
    c.obj({ Type: "Annot", Subtype: "Stamp", F: 4, AP: { N: appearance }, Rect: [30, 20, 50, 80] })
  );
  page.node.set(PDFName.of("Annots"), c.obj([annot]));
  return pdf.save();
}
it("maps the transformed appearance BBox into annotation space independent of the page's preceding graphics state", async () => {
  const bytes = await stampFile(),
    options = recipe(bytes);
  const plan = await previewAnnotationFlatten(bytes, options);
  expect(plan.items[0]).toMatchObject({
    appearanceBox: { left: 1, right: 2, bottom: 0, top: 2 },
    placement: [20, 0, 0, 30, 10, 20],
  });
  const output = await flattenAnnotations(bytes, options),
    facts = await analyzePdf(output.bytes);
  expect(output.plan).toEqual(plan);
  expect(facts.pages[0]).toMatchObject({
    annotations: [],
    formCalls: 1,
    issues: [],
    pathBounds: { left: 30, right: 50, bottom: 20, top: 80 },
  });
  expect((await analyzePdf(bytes)).pages[0].annotations).toHaveLength(1);
  await expect(flattenAnnotations(output.bytes, options)).rejects.toThrow(/revision/);
});
it("prunes flattened widgets while preserving field siblings and their calculation references", async () => {
  const pdf = await PDFDocument.create({ updateMetadata: false }),
    p1 = pdf.addPage([100, 200]),
    p2 = pdf.addPage([100, 200]),
    c = pdf.context;
  const ap = c.register(
    c.flateStream("0 0 1 1 re f", { Type: "XObject", Subtype: "Form", BBox: [0, 0, 1, 1] })
  );
  const parent = c.register(c.obj({ T: PDFString.of("Language"), FT: "Btn", V: "Yes" }));
  function widget(page: typeof p1) {
    return c.register(
      c.obj({
        Subtype: "Widget",
        P: page.ref,
        Parent: parent,
        AS: "Yes",
        F: 4,
        Rect: [5, 5, 15, 15],
        AP: { N: { Yes: ap } },
      })
    );
  }
  const w1 = widget(p1),
    w2 = widget(p2);
  c.lookup(parent).set(PDFName.of("Kids"), c.obj([w1, w2]));
  p1.node.set(PDFName.of("Annots"), c.obj([w1]));
  p2.node.set(PDFName.of("Annots"), c.obj([w2]));
  pdf.catalog.set(PDFName.of("AcroForm"), c.obj({ Fields: [parent], CO: [parent] }));
  const bytes = await pdf.save({ updateFieldAppearances: false }),
    one = await flattenAnnotations(bytes, {
      ...recipe(bytes),
      pages: { segments: [{ first: 1 }] },
    });
  expect((await inspectFields(one.bytes)).fields).toMatchObject([
    { name: "Language", widgets: [{ page: 2 }] },
  ]);
  const two = await flattenAnnotations(one.bytes, recipe(one.bytes));
  expect((await inspectFields(two.bytes)).fields).toEqual([]);
});
it("preserves overlay order when an earlier print annotation has no usable appearance", async () => {
  const pdf = await PDFDocument.load(await stampFile()),
    page = pdf.getPage(0),
    c = pdf.context;
  page.node
    .Annots()!
    .insert(0, c.register(c.obj({ Subtype: "Square", F: 4, Rect: [0, 0, 80, 80] })));
  const bytes = await pdf.save(),
    plan = await previewAnnotationFlatten(bytes, recipe(bytes));
  expect(plan).toMatchObject({ canApply: false, printableCandidates: 2, items: [] });
  expect(plan.blocked.map((row) => row.reason)).toEqual([
    "Missing normal appearance stream",
    "Earlier printable annotation must retain stacking order",
  ]);
  await expect(flattenAnnotations(bytes, recipe(bytes))).rejects.toThrow(/Cannot flatten/);
  const output = await flattenAnnotations(bytes, { ...recipe(bytes), unresolved: "keep" });
  expect(output.bytes).toEqual(bytes);
});
it("keeps unsupported normal states and reports an unbalanced original stream without altering artwork", async () => {
  const pdf = await PDFDocument.load(await stampFile()),
    page = pdf.getPage(0),
    c = pdf.context;
  page.node.set(PDFName.of("Contents"), c.register(c.flateStream("q")));
  const bytes = await pdf.save(),
    plan = await previewAnnotationFlatten(bytes, recipe(bytes));
  expect(plan).toMatchObject({
    canApply: false,
    items: [],
    blocked: [{ reason: "Page content has an unbalanced graphics or text state" }],
  });
});
