import { PDFDocument, PDFHexString, PDFName } from "pdf-lib";
import { it, expect } from "vitest";
import { inspectRasters } from "../src/preflight/index.js";
import { undoPrediction, rasterPixels, sampleValue } from "../src/preflight/predictors.js";
async function photo(raw: Uint8Array, attributes: Record<string, unknown>, body = "/Photo Do") {
  const pdf = await PDFDocument.create({ updateMetadata: false });
  const page = pdf.addPage([200, 200]),
    c = pdf.context;
  const img = c.register(
    c.flateStream(raw, {
      Type: "XObject",
      Subtype: "Image",
      Width: 2,
      Height: 1,
      ColorSpace: "DeviceRGB",
      BitsPerComponent: 8,
      ...attributes,
    })
  );
  page.node.set(PDFName.of("Resources"), c.obj({ XObject: { Photo: img } }));
  page.node.set(PDFName.of("Contents"), c.register(c.flateStream(body)));
  return pdf.save();
}
it("reverses TIFF horizontal differencing in component units at 4 and 16 bits", () => {
  const nibbles = undoPrediction(
    Uint8Array.of(0x33, 0x40),
    { code: 2, columns: 3, colors: 1, bits: 4 },
    2
  );
  expect([0, 1, 2].map((i) => sampleValue(nibbles, i, 4))).toEqual([3, 6, 10]);
  const words = undoPrediction(
    Uint8Array.of(0x01, 0xff, 0x00, 0x02),
    { code: 2, columns: 2, colors: 1, bits: 16 },
    4
  );
  expect(sampleValue(words, 1, 16)).toBe(513);
});
it("applies adaptive PNG filters with left/up neighbors reset for each row", () => {
  const data = Uint8Array.of(1, 10, 5, 5, 2, 1, 2, 3, 4, 1, 1, 1);
  const actual = undoPrediction(data, { code: 15, columns: 3, colors: 1, bits: 8 }, 9);
  expect([...actual]).toEqual([10, 15, 20, 11, 17, 23, 12, 18, 24]);
  expect(() => undoPrediction(data, { code: 15, columns: 3, colors: 1, bits: 8 }, 10)).toThrow(
    /tile/
  );
});
it("ignores padding at the end of packed image rows", () => {
  const values: number[] = [];
  rasterPixels(
    { width: 3, height: 2, bits: 2, channels: 1 },
    Uint8Array.of(0b00011011, 0b11100100),
    (_x, _y, value) => values.push(value[0])
  );
  expect(values).toEqual([0, 1, 2, 3, 2, 1]);
});
it("counts actual CMYK coverage and white pixels, measures unique stream contents once per context", async () => {
  const bytes = await photo(
    Uint8Array.of(0, 0, 0, 0, 255, 255, 255, 200),
    { ColorSpace: "DeviceCMYK" },
    "/Photo Do q /Photo Do Q"
  );
  const result = await inspectRasters(bytes, { bins: 4, inkLimit: 300 });
  expect(result).toMatchObject({ complete: true, pixelsDecoded: 2, bytesDecoded: 8 });
  expect(result.entries[0]).toMatchObject({
    occurrences: 2,
    facts: { paperWhite: 1, inkCoverage: { overLimit: 1, peak: { x: 1, y: 0 } } },
  });
  expect(result.entries[0].facts!.channels[0].histogram).toEqual([1, 0, 0, 1]);
});
it("applies Indexed palette lookup and PNG prediction before reporting normalized channels", async () => {
  const palette = PDFHexString.of("FF0000FFFFFF");
  const indexed = [PDFName.of("Indexed"), PDFName.of("DeviceRGB"), 1, palette];
  const bytes = await photo(Uint8Array.of(1, 0, 1), {
    ColorSpace: indexed,
    DecodeParms: { Predictor: 15, Columns: 2, Colors: 1, BitsPerComponent: 8 },
  });
  const result = await inspectRasters(bytes);
  expect(result.entries[0].facts).toMatchObject({
    model: "DeviceRGB",
    paperWhite: 1,
    neutral: 1,
    channels: [{ mean: 1 }, { mean: 0.5 }, { mean: 0.5 }],
  });
});
it("counts stencil coverage after Decode inversion", async () => {
  const bytes = await photo(Uint8Array.of(0b10000000), {
    Width: 3,
    BitsPerComponent: 1,
    ImageMask: true,
    Decode: [1, 0],
  });
  const result = await inspectRasters(bytes);
  expect(result.entries[0].facts?.stencil).toEqual({ marked: 1, clear: 2 });
});
it("returns partial analytics for unsupported compression, inline payloads and budget exhaustion", async () => {
  const raw = await photo(Uint8Array.of(0, 0, 0, 255, 255, 255), {});
  const budget = await inspectRasters(raw, { maxPixels: 1 });
  expect(budget).toMatchObject({
    complete: false,
    pixelsDecoded: 0,
    entries: [{ reason: "Job pixel budget exceeded" }],
  });
  const embedded = await photo(Uint8Array.of(1), {}, "BI /W 1 /H 1 /BPC 8 /CS /G ID x EI");
  expect((await inspectRasters(embedded)).entries[0]).toMatchObject({ inline: true, facts: null });
});
