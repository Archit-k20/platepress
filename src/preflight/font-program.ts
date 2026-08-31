import { createHash } from "node:crypto";
import { BinaryReader } from "./binary-reader.js";
import { readUnicodeCmap, type CmapRecord } from "./font-cmap.js";
import { trueTypeOutlines, type GlyphShape } from "./font-outline.js";

export interface FontTable {
  tag: string;
  offset: number;
  length: number;
  checksum: number;
  computed: number | null;
}
export interface FontName {
  id: number;
  platform: number;
  encoding: number;
  language: number;
  value: string;
}
export interface FontIssue {
  table: string;
  reason: string;
}
export interface FontCharacter {
  code: number;
  character: string;
  glyph: number | null;
  present: boolean | null;
  advance: number | null;
  bearing: number | null;
  shape: GlyphShape | null;
  requiredGlyphs: number[] | null;
}
export interface FontProgram {
  sha256: string;
  collectionIndex: number;
  collectionSize: number;
  flavor: string;
  tables: FontTable[];
  issues: FontIssue[];
  names: FontName[];
  family: string | null;
  style: string | null;
  postscript: string | null;
  unitsPerEm: number | null;
  glyphs: number | null;
  ascender: number | null;
  descender: number | null;
  flags: { bits: number; level: string; noSubsetting: boolean; bitmapOnly: boolean } | null;
  ranges: {
    first: number;
    last: number;
    weight: number;
    width: number;
    selection: number;
    vendor: string;
  } | null;
  axes: {
    tag: string;
    min: number;
    default: number;
    max: number;
    hidden: boolean;
    name: string | null;
  }[];
  cmap: CmapRecord[];
  selectedCmap: CmapRecord | null;
  characters: FontCharacter[];
}
function checksum(view: BinaryReader, skipAdjustment: boolean) {
  let total = 0;
  for (let offset = 0; offset < view.bytes.length; offset += 4) {
    if (skipAdjustment && offset === 8) continue;
    // Directory checksums include zero padding to a 32-bit boundary. Read
    // just the declared bytes so unrelated following data cannot leak in.
    const v =
      (view.bytes[offset] ?? 0) * 0x1000000 +
      ((view.bytes[offset + 1] ?? 0) << 16) +
      ((view.bytes[offset + 2] ?? 0) << 8) +
      (view.bytes[offset + 3] ?? 0);
    total = (total + v) >>> 0;
  }
  return total;
}
function directory(source: BinaryReader, index: number, issues: FontIssue[]) {
  let start = 0,
    collectionSize = 1;
  if (source.signature(0) === "ttcf") {
    collectionSize = source.u32(8);
    if (!collectionSize || collectionSize > 4096)
      throw new Error("Unsupported TrueType collection size");
    source.require(12, collectionSize * 4);
  }
  if (!Number.isInteger(index) || index < 0 || index >= collectionSize)
    throw new Error("Font collection index out of range");
  if (source.signature(0) === "ttcf") start = source.u32(12 + 4 * index);
  const code = source.signature(start),
    flavor = source.u32(start) === 0x00010000 ? "TrueType" : code;
  if (!["TrueType", "OTTO", "true", "typ1"].includes(flavor))
    throw new Error("Font program is outside supported OpenType/SFNT encodings");
  const count = source.u16(start + 4);
  if (count > 4096) throw new Error("Font table count exceeds the supported maximum");
  source.require(start + 12, count * 16);
  const tables: FontTable[] = [],
    views = new Map<string, BinaryReader>();
  const spans: { tag: string; start: number; end: number }[] = [];
  let checksumBytes = 0;
  for (let i = 0; i < count; i++) {
    const at = start + 12 + i * 16,
      tag = source.signature(at),
      expected = source.u32(at + 4),
      offset = source.u32(at + 8),
      length = source.u32(at + 12);
    const record = { tag, offset, length, checksum: expected, computed: null as number | null };
    tables.push(record);
    if (views.has(tag)) {
      issues.push({ table: tag, reason: "Duplicate SFNT table tag" });
      continue;
    }
    try {
      const block = source.sub(offset, length, tag);
      if (offset % 4) issues.push({ table: tag, reason: "Unaligned SFNT table" });
      if (offset < start + 12 + count * 16 && offset + length > start)
        throw new Error("Table overlaps active SFNT directory");
      if (checksumBytes + length > 256 * 1024 * 1024)
        throw new Error("Font table checksum budget exceeded");
      checksumBytes += length;
      record.computed = checksum(block, tag === "head");
      if (record.computed !== expected)
        issues.push({ table: tag, reason: "Table checksum mismatch" });
      views.set(tag, block);
      if (length) spans.push({ tag, start: offset, end: offset + length });
    } catch (e) {
      issues.push({ table: tag, reason: e instanceof Error ? e.message : String(e) });
    }
  }
  spans.sort((a, b) => a.start - b.start || b.end - a.end);
  let end = 0;
  for (const span of spans) {
    if (span.start < end) issues.push({ table: span.tag, reason: "Overlapping SFNT table data" });
    end = Math.max(end, span.end);
  }
  return { collectionSize, flavor, tables, views };
}
function names(r: BinaryReader): FontName[] {
  const format = r.u16(0),
    count = r.u16(2),
    storage = r.u16(4);
  if (format !== 0 && format !== 1) throw new Error("Unsupported naming table format");
  r.require(6, count * 12);
  if (storage < 6 + count * 12) throw new Error("Name storage overlaps naming records");
  const names: FontName[] = [];
  for (let i = 0; i < count; i++) {
    const at = 6 + i * 12,
      platform = r.u16(at),
      encoding = r.u16(at + 2),
      language = r.u16(at + 4),
      id = r.u16(at + 6);
    const size = r.u16(at + 8),
      offset = storage + r.u16(at + 10);
    r.require(offset, size);
    let value: string;
    if (platform === 0 || (platform === 3 && [0, 1, 10].includes(encoding)))
      value = r.utf16(offset, size);
    else if (platform === 1 && encoding === 0)
      value = new TextDecoder("macintosh").decode(r.bytes.subarray(offset, offset + size));
    else continue;
    names.push({ id, platform, encoding, language, value });
  }
  return names;
}
function bestName(list: FontName[], ...ids: number[]) {
  for (const id of ids) {
