import { PDFDocument, PDFName } from "pdf-lib";
import { expect, it } from "vitest";
import {
  inspectFontProgram,
  compileToUnicode,
  auditDocumentFonts,
} from "../src/preflight/index.js";
import { readUnicodeCmap } from "../src/preflight/font-cmap.js";
import { BinaryReader } from "../src/preflight/binary-reader.js";
function tableMap() {
  const head = Buffer.alloc(54);
  head.writeUInt32BE(0x5f0f3cf5, 12);
  head.writeUInt16BE(1000, 18);
  head.writeInt16BE(0, 50);
  const maxp = Buffer.alloc(6);
  maxp.writeUInt32BE(0x00010000);
  maxp.writeUInt16BE(3, 4);
  const hhea = Buffer.alloc(36);
  hhea.writeInt16BE(800, 4);
  hhea.writeInt16BE(-200, 6);
  hhea.writeUInt16BE(2, 34);
  const hmtx = Buffer.alloc(10);
  hmtx.writeUInt16BE(500);
  hmtx.writeUInt16BE(750, 4);
  hmtx.writeInt16BE(-15, 8);
  const name = Buffer.alloc(30);
  name.writeUInt16BE(1, 2);
  name.writeUInt16BE(18, 4);
  [3, 1, 0x0409, 1, 12, 0].forEach((v, i) => name.writeUInt16BE(v, 6 + 2 * i));
  Buffer.from("Binder", "utf16le").swap16().copy(name, 18);
  const os2 = Buffer.alloc(78);
  os2.writeUInt16BE(550, 4);
  os2.writeUInt16BE(5, 6);
  os2.writeUInt16BE(0x104, 8);
  os2.write("BIND", 58);
  os2.writeUInt16BE(65, 64);
  os2.writeUInt16BE(65, 66);
  const glyf = Buffer.alloc(36);
  glyf.writeInt16BE(1);
  glyf.writeInt16BE(100, 6);
  glyf.writeInt16BE(100, 8);
  glyf.writeUInt16BE(0, 10);
  glyf.writeUInt16BE(0, 12);
  glyf[14] = 0x31;
  glyf.writeInt16BE(-1, 16);
  glyf.writeInt16BE(100, 22);
  glyf.writeInt16BE(100, 24);
  glyf.writeUInt16BE(0x0203, 26);
  glyf.writeUInt16BE(1, 28);
  glyf.writeInt16BE(10, 30);
  glyf.writeInt16BE(-20, 32);
  const loca = Buffer.alloc(8);
  [0, 0, 8, 18].forEach((v, i) => loca.writeUInt16BE(v, i * 2));
  const cmap = Buffer.alloc(52);
  cmap.writeUInt16BE(1, 2);
  cmap.writeUInt16BE(3, 4);
  cmap.writeUInt16BE(10, 6);
  cmap.writeUInt32BE(12, 8);
  cmap.writeUInt16BE(12, 12);
  cmap.writeUInt32BE(40, 16);
  cmap.writeUInt32BE(2, 24);
  [65, 65, 1, 0x10000, 0x10000, 2].forEach((v, i) => cmap.writeUInt32BE(v, 28 + i * 4));
  return { head, maxp, hhea, hmtx, name, "OS/2": os2, glyf, loca, cmap };
}
function fontFile(tables = tableMap()) {
  const fields = Object.entries(tables);
  const directory = Buffer.alloc(12 + 16 * fields.length);
  directory.writeUInt32BE(0x00010000);
  directory.writeUInt16BE(fields.length, 4);
  const chunks = [directory];
  let offset = directory.length;
  for (const [i, [name, raw]] of fields.entries()) {
    const bytes = Buffer.alloc(Math.ceil(raw.length / 4) * 4);
    raw.copy(bytes);
    let checksum = 0;
    for (let i = 0; i < bytes.length; i += 4)
      if (name !== "head" || i !== 8) checksum = (checksum + bytes.readUInt32BE(i)) >>> 0;
    const at = 12 + i * 16;
    directory.write(name, at);
    directory.writeUInt32BE(checksum, at + 4);
    directory.writeUInt32BE(offset, at + 8);
    directory.writeUInt32BE(raw.length, at + 12);
    offset += bytes.length;
    chunks.push(bytes);
  }
  return Buffer.concat(chunks);
}
it("inspects Unicode scalar coverage, advances, SFNT checksums and embedded simple/compound glyph records", () => {
  const font = inspectFontProgram(fontFile(), "A𐀀?A");
  expect(font).toMatchObject({
    family: "Binder",
    unitsPerEm: 1000,
    glyphs: 3,
    ascender: 800,
    issues: [],
    flags: { level: "preview-and-print", noSubsetting: true },
    ranges: { weight: 550, vendor: "BIND" },
  });
  expect(font.characters).toHaveLength(3);
  expect(font.characters[0]).toMatchObject({
    glyph: 1,
    advance: 750,
    shape: { kind: "simple", points: 1 },
  });
  expect(font.characters[1]).toMatchObject({
    glyph: 2,
    advance: 750,
    bearing: -15,
    requiredGlyphs: [1, 2],
    shape: {
      kind: "compound",
      components: [{ id: 1, translation: [10, -20], useMetrics: true }],
    },
  });
  expect(font.characters[2]).toMatchObject({ glyph: 0, present: false });
});
it("detects cyclic glyf data and out of bounds SFNT tables without hiding other known font facts", () => {
  const tables = tableMap();
  tables.glyf.writeUInt16BE(2, 28);
  const bytes = fontFile(tables);
  bytes.writeUInt32BE(0xffffffff, 12 + 16 * 2 + 8);
  const x = inspectFontProgram(bytes, "𐀀");
  expect(x.family).toBe("Binder");
  expect(x.issues.some((i) => i.reason.includes("Cycle"))).toBe(true);
  expect(x.issues.some((i) => i.table === "hhea")).toBe(true);
});
it("evaluates legacy format-4 relative glyph-array offsets and idDelta", () => {
  const buf = Buffer.alloc(48);
  buf.writeUInt16BE(1, 2);
  buf.writeUInt16BE(3, 4);
  buf.writeUInt16BE(1, 6);
  buf.writeUInt32BE(12, 8);
  const sub = buf.subarray(12);
  sub.writeUInt16BE(4);
  sub.writeUInt16BE(36, 2);
  sub.writeUInt16BE(4, 6);
  [66, 65535, 0, 65, 65535, 2, 1, 4, 0, 7, 0].forEach((n, i) => sub.writeUInt16BE(n, 14 + 2 * i));
  const cmap = readUnicodeCmap(new BinaryReader(buf));
  expect(cmap.lookup!(65)).toBe(9);
  expect(cmap.lookup!(66)).toBe(0);
  expect(cmap.lookup!(65535)).toBe(0);
});
const mapping = [
  "% simple mixed-width map",
  "/CIDInit /ProcSet findresource begin",
  "1 dict begin",
  "begincmap",
  "2 begincodespacerange <00> <7F> <8100> <81FF> endcodespacerange",
  "2 beginbfchar <41> <0041> <42> <D83DDE00> endbfchar",
  "2 beginbfrange <50> <51> [<00660069><0066006c>] <8101> <8103> <0061> endbfrange",
  "endcmap end end",
].join("\n");
it("decodes multibyte text, ligatures and supplementary scalars through embedded ToUnicode data", () => {
  const cmap = compileToUnicode(Buffer.from(mapping));
  const decoded = cmap.decode(Buffer.from("4142505181018103ff", "hex"));
  expect(decoded.map((c) => c.unicode)).toEqual(["A", "😀", "fi", "fl", "a", "c", null]);
  expect(decoded.at(-1)?.status).toBe("outside-codespace");
  expect(cmap.mappedCodes).toBe(7);
  expect(() =>
    compileToUnicode(
      Buffer.from(mapping.replace("<8100> <81FF>", "<0100> <01FF>").replaceAll("<81", "<01"))
    )
  ).toThrow(/Ambiguous/);
  expect(() =>
    compileToUnicode(Buffer.from(mapping.replace("<00660069><0066006c>", "<00660069>")))
  ).toThrow(/array length/);
});
it("audits PDF font resource declarations, composite metrics, writing direction and actual embedded program bytes", async () => {
  const pdf = await PDFDocument.create(),
    page = pdf.addPage([300, 300]),
    c = pdf.context;
  const program = c.register(c.flateStream(fontFile())),
    desc = c.register(c.obj({ Type: "FontDescriptor", FontFile2: program }));
  const cid = c.register(
    c.obj({
      Type: "Font",
      Subtype: "CIDFontType2",
      BaseFont: "Binder",
      FontDescriptor: desc,
      W: [7, [600, 610], 15, 17, 800],
      DW: 1000,
      W2: [7, 7, -1100, 290, 810],
      DW2: [890, -1005],
    })
  );
  const map = c.register(c.flateStream(mapping));
  const font = c.register(
    c.obj({
      Type: "Font",
      Subtype: "Type0",
      Encoding: "Identity-V",
      ToUnicode: map,
      DescendantFonts: [cid],
    })
  );
  page.node.set(PDFName.of("Resources"), c.obj({ Font: { Body: font, Alias: font } }));
  const result = await auditDocumentFonts(await pdf.save(), {
    text: "A",
    metricCodes: [7, 8, 15, 20],
    encodedHex: "8102",
  });
  expect(result.fonts).toHaveLength(1);
  expect(result.fonts[0].locations).toHaveLength(2);
  expect(result.fonts[0].unicode.decoded[0].unicode).toBe("b");
  const metrics = result.fonts[0].metricSets[0].advances;
  expect(metrics[0]).toMatchObject({ width: 600, verticalAdvance: -1100, originX: 290 });
  expect(metrics[1]).toMatchObject({
    width: 610,
    verticalAdvance: -1005,
    originX: 305,
    originY: 890,
  });
  expect(metrics[2].width).toBe(800);
  expect(metrics[3]).toMatchObject({ source: "default", width: 1000 });
  expect(result.programs[0].characters[0].glyph).toBe(1);
});
