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
