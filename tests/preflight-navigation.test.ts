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
    })
  );
  const password = c.register(
    c.obj({ FT: "Tx", T: PDFString.of("Operator"), V: PDFString.of("private fixture"), Ff: 8192 })
  );
  const parent = c.register(c.obj({ T: PDFString.of("Proof"), FT: "Tx", Ff: 2 }));
  const child = c.register(c.obj({ T: PDFString.of("Initials"), Parent: parent }));
  const widget = c.register(
    c.obj({ Subtype: "Widget", Parent: child, P: pg.ref, F: 4, Rect: [0, 0, 10, 10] })
  );
  c.lookup(parent).set(PDFName.of("Kids"), c.obj([child]));
  c.lookup(child).set(PDFName.of("Kids"), c.obj([widget]));
  pg.node.set(
    PDFName.of("Annots"),
    c.obj([widget, c.register(c.obj({ Subtype: "Widget", NM: PDFString.of("Loose") }))])
  );
  pdf.catalog.set(
    PDFName.of("AcroForm"),
    c.obj({ Fields: [choice, password, parent], NeedAppearances: true })
  );
  const r = await inspectFields(await pdf.save());
  expect(r).toMatchObject({ needAppearances: true, orphanWidgets: [{ page: 1, name: "Loose" }] });
  expect(r.fields.find((f) => f.name === "Proof.Initials")).toMatchObject({
    type: "Tx",
    required: true,
    widgets: [{ page: 1, printable: true, appearance: { hasNormal: false } }],
  });
  expect(r.fields.find((f) => f.name === "Operator")).toMatchObject({ password: true, value: [] });
  expect(r.issues.map((i) => i.reason)).toEqual(
    expect.arrayContaining([
      "Choice field value is outside option list",
      "Required field has no value",
      "Printable widget lacks a usable normal appearance",
    ])
  );
});
async function layers() {
  const pdf = await PDFDocument.create(),
    pg = pdf.addPage([100, 200]),
    c = pdf.context;
  const a = c.register(
    c.obj({
      Type: "OCG",
      Name: PDFString.of("Dieline"),
      Usage: { Print: { PrintState: "OFF", Subtype: "Technical" } },
    })
  );
  const b = c.register(c.obj({ Type: "OCG", Name: PDFString.of("English") }));
  const d = c.register(c.obj({ Type: "OCG", Name: PDFString.of("Italian") }));
  const member = c.register(
    c.obj({ Type: "OCMD", OCGs: [a, b], VE: [PDFName.of("And"), b, [PDFName.of("Not"), a]] })
  );
  const form = c.register(
    c.flateStream("0 0 10 10 re f", {
      Type: "XObject",
      Subtype: "Form",
      OC: member,
      BBox: [0, 0, 20, 20],
    })
  );
  const config = c.obj({
    Name: PDFString.of("Retail"),
    BaseState: "ON",
    OFF: [d],
    RBGroups: [[b, d]],
    Locked: [a],
    AS: [{ Event: "Print", Category: ["Print"], OCGs: [a] }],
  });
  pdf.catalog.set(PDFName.of("OCProperties"), c.obj({ OCGs: [a, b, d], D: config }));
  pg.node.set(
    PDFName.of("Resources"),
    c.obj({ Properties: { Cut: a, Language: b }, XObject: { Dot: form } })
  );
  pg.node.set(
    PDFName.of("Contents"),
    c.register(c.flateStream("/OC /Cut BDC 0 0 10 10 re S EMC /OC /Language BDC /Dot Do EMC"))
  );
  pg.node.set(PDFName.of("Annots"), c.obj([c.register(c.obj({ Subtype: "Text", F: 4, OC: a }))]));
  return pdf.save();
}
it("evaluates print usage applications, membership expressions and annotations under the same layer state", async () => {
  const bytes = await layers();
  const r = await inspectLayers(bytes, { configuration: "Retail", event: "Print" });
  expect(r.groups.map((g) => g.state)).toEqual(["off", "on", "off"]);
  expect(r.pages[0]).toMatchObject({
    paint: { on: 1, off: 1, unknown: 0 },
    annotations: [{ state: "off" }],
  });
  const screen = await inspectLayers(bytes, { event: "View" });
  expect(screen.pages[0].uses.map((u) => u.state)).toEqual(["on", "on", "off"]);
  expect(screen.pages[0].annotations[0].state).toBe("on");
});
it("honors explicit locks and radio exclusion while evaluating nested marked content", async () => {
  const bytes = await layers();
  const r = await inspectLayers(bytes, { overrides: [{ group: 3, state: "on" }] });
  expect(r.groups.map((g) => g.state)).toEqual(["off", "off", "on"]);
  expect(r.pages[0].paint.off).toBe(2);
  await expect(inspectLayers(bytes, { overrides: [{ group: 1, state: "on" }] })).rejects.toThrow(
    /locked/
  );
  await expect(inspectLayers(bytes, { configuration: "stale name" })).rejects.toThrow(
    /missing or ambiguous/
  );
});
