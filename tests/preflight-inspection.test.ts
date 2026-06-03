import { PDFDocument, PDFName, PDFArray, type PDFDict } from "pdf-lib";
import { expect, it } from "vitest";
import {
  analyzePdf,
  evaluatePreflight,
  preflightPdf,
  comparePreflights,
  separationInventory,
  summarizePreflight,
} from "../src/preflight/index.js";

async function source(
  options: { scale?: number; extra?: string; body?: string; bleed?: boolean } = {}
) {
  const pdf = await PDFDocument.create({ updateMetadata: false });
  const page = pdf.addPage([200, 250]);
  page.setCropBox(5, 5, 190, 240);
  page.setTrimBox(12, 12, 176, 226);
  if (options.bleed) page.setBleedBox(6, 6, 188, 238);
  const ctx = pdf.context;
  const image = ctx.register(
    ctx.stream(new Uint8Array(300), {
      Type: "XObject",
      Subtype: "Image",
      Width: 100,
      Height: 1,
      BitsPerComponent: 8,
      ColorSpace: "DeviceRGB",
    })
  );
  const form = ctx.register(
    ctx.flateStream("/Pixel Do", {
      Type: "XObject",
      Subtype: "Form",
      BBox: [0, 0, 1, 1],
      Matrix: [2, 0, 0, 1, 0, 0],
      Resources: { XObject: { Pixel: image } },
    })
  );
  const font = ctx.register(ctx.obj({ Type: "Font", Subtype: "Type1", BaseFont: "Courier" }));
  const gs = ctx.register(ctx.obj({ Type: "ExtGState", ca: 0.4, OP: true }));
  page.node.set(
    PDFName.of("Resources"),
    ctx.obj({
      XObject: { Proof: form, Unused: image },
      Font: { Body: font },
      ExtGState: { Tint: gs },
      ColorSpace: {
        Spot: [
          PDFName.of("Separation"),
          PDFName.of("Varnish"),
          PDFName.of("DeviceCMYK"),
          ctx.obj({}),
        ],
      },
    })
  );
  const first = ctx.register(ctx.flateStream("q 1 0 0 1 10 20 cm "));
  const second = ctx.register(
    ctx.flateStream(
      options.body ??
        [
          (options.scale ?? 36) + " 0 0 36 0 0 cm /Proof Do Q",
          "BT /Body 4 Tf (press) Tj ET",
          "/Tint gs /Spot cs .5 scn 20 40 5 10 re f",
          "0 0 0 0 k 1 1 10 10 re f",
          "1 1 1 1 K 0 w 0 0 m 10 10 l S",
          options.extra ?? "",
        ].join("\n")
    )
  );
  page.node.set(PDFName.of("Contents"), ctx.obj([first, second]));
  return pdf.save({ addDefaultPage: false });
}
it("inspects actual nested placements with inherited state across content streams", async () => {
  const facts = await analyzePdf(await source());
  const page = facts.pages[0];
  expect(page.images).toHaveLength(1);
  expect(page.images[0]).toMatchObject({
    path: "page/Proof/Pixel",
    ppi: { x: 100, y: 2 },
    bounds: { left: 10, right: 82, bottom: 20, top: 56 },
  });
  expect(page.fonts[0]).toMatchObject({
    sizePt: 4,
    bytes: 5,
    font: { baseName: "Courier", embedded: false },
  });
  expect(page.formCalls).toBe(1);
  expect(page.issues).toEqual([]);
  expect(page.transparency).toHaveLength(1);
});
it("applies independent profile overrides, spot allowlists and ink coverage at painting time", async () => {
  const report = await preflightPdf(await source({ bleed: true }), {
    name: "press",
    minimumBleedPt: 8,
    allowedSpotColors: [],
    overrides: { "white-overprint": "error" },
  });
  expect(report.counts.error).toBe(1);
  expect(report.findings.filter((f) => f.rule === "insufficient-bleed")).toHaveLength(4);
  expect(report.findings.map((f) => f.rule)).toEqual(
    expect.arrayContaining([
      "spot-color",
      "hairline",
      "font-unembedded",
      "image-density",
      "ink-coverage",
      "white-overprint",
    ])
  );
  expect(separationInventory(report.facts).identifiedPlates).toEqual([
    "Black",
    "Cyan",
    "Magenta",
    "Varnish",
    "Yellow",
  ]);
  expect(summarizePreflight(report).images).toMatchObject({ placements: 1, minimumObservedPpi: 2 });
});
it("inspects intended blanks without counting resources that were only defined", async () => {
  const report = await preflightPdf(await source({ body: "Q BT /Body 12 Tf ET" }));
  expect(report.complete).toBe(true);
  expect(report.findings.map((f) => f.rule)).toEqual(["empty-page"]);
});
it("retains evidence when evaluation cannot completely interpret a stream", async () => {
  const facts = await analyzePdf(await source({ extra: "xyzUnexpected" }));
  const report = evaluatePreflight(facts, {
    name: "silent",
    overrides: { "analysis-incomplete": "off" },
  });
  expect(report.complete).toBe(false);
  expect(report.pass).toBe(false);
  expect(report.facts.pages[0].issues).toContainEqual(
    expect.objectContaining({ code: "unknown-operator" })
  );
});
it("compares changed numeric observations independently of stable earlier findings", async () => {
  const before = await preflightPdf(await source());
  const after = await preflightPdf(await source({ scale: 72 }));
  const delta = comparePreflights(before, after);
  expect(delta.changed.map((c) => c.before.rule)).toEqual(["image-density"]);
  expect(delta.changed[0].after.evidence.ppiX).toBe(50);
  expect(delta.affectedPages).toEqual([1]);
  expect(delta.added).toEqual([]);
  expect(() => comparePreflights(before, { ...after, profile: "different" })).toThrow(
    /same preflight profile/
  );
});
it("reports a recursive form without looping and rejects invalid selections", async () => {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([100, 100]),
    c = pdf.context;
  const stream = c.flateStream("/Loop Do", {
    Type: "XObject",
    Subtype: "Form",
    BBox: [0, 0, 1, 1],
  });
  const form = c.register(stream);
  stream.dict.set(PDFName.of("Resources"), c.obj({ XObject: { Loop: form } }));
  page.node.set(PDFName.of("Resources"), c.obj({ XObject: { Loop: form } }));
  page.node.set(PDFName.of("Contents"), c.register(c.flateStream("/Loop Do")));
  const bytes = await pdf.save();
  expect((await analyzePdf(bytes)).pages[0].issues[0]).toMatchObject({
    code: "recursive-form",
    path: "page/Loop/Loop",
  });
  await expect(analyzePdf(bytes, { pages: [0] })).rejects.toThrow(/outside/);
  await expect(analyzePdf(bytes, { limits: { maxBytes: 2 } })).rejects.toThrow(/byte limit/);
});
