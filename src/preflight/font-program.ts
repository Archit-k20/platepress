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
    const matches = list.filter((n) => n.id === id);
    const found =
      matches.find((n) => n.platform === 3 && n.language === 0x0409) ??
      matches.find((n) => n.platform === 0) ??
      matches[0];
    if (found) return found.value;
  }
  return null;
}
export function inspectFontProgram(bytes: Uint8Array, text = "", index = 0): FontProgram {
  if (bytes.length > 128 * 1024 * 1024) throw new Error("Font program exceeds 128 MiB");
  if (text.length > 8192) throw new Error("Font sample text exceeds 8192 code units");
  const issues: FontIssue[] = [],
    source = new BinaryReader(bytes, "Font"),
    dir = directory(source, index, issues);
  const program: FontProgram = {
    sha256: createHash("sha256").update(bytes).digest("hex"),
    collectionIndex: index,
    collectionSize: dir.collectionSize,
    flavor: dir.flavor,
    tables: dir.tables,
    issues,
    names: [],
    family: null,
    style: null,
    postscript: null,
    unitsPerEm: null,
    glyphs: null,
    ascender: null,
    descender: null,
    flags: null,
    ranges: null,
    axes: [],
    cmap: [],
    selectedCmap: null,
    characters: [],
  };
  function read<T>(tag: string, fn: (r: BinaryReader) => T): T | null {
    const view = dir.views.get(tag);
    if (!view) return null;
    try {
      return fn(view);
    } catch (e) {
      issues.push({ table: tag, reason: e instanceof Error ? e.message : String(e) });
      return null;
    }
  }
  program.names = read("name", names) ?? [];
  program.family = bestName(program.names, 16, 1);
  program.style = bestName(program.names, 17, 2);
  program.postscript = bestName(program.names, 6);
  const head = read("head", (r) => {
    if (r.u32(12) !== 0x5f0f3cf5) throw new Error("head magic constant is incorrect");
    const units = r.u16(18);
    if (units < 16 || units > 16384) throw new Error("Invalid design units per em");
    return { units, loca: r.i16(50) };
  });
  program.unitsPerEm = head?.units ?? null;
  const glyphs = read("maxp", (r) => r.u16(4));
  program.glyphs = glyphs;
  const horizontal = read("hhea", (r) => ({
    ascender: r.i16(4),
    descender: r.i16(6),
    longMetrics: r.u16(34),
  }));
  program.ascender = horizontal?.ascender ?? null;
  program.descender = horizontal?.descender ?? null;
  read("OS/2", (r) => {
    const bits = r.u16(8);
    const mask = bits & 14;
    const level =
      mask === 0
        ? "installable"
        : mask === 2
          ? "restricted"
          : mask === 4
            ? "preview-and-print"
            : mask === 8
              ? "editable"
              : "mixed";
    program.flags = { bits, level, noSubsetting: !!(bits & 256), bitmapOnly: !!(bits & 512) };
    program.ranges = {
      weight: r.u16(4),
      width: r.u16(6),
      selection: r.u16(62),
      vendor: r.signature(58),
      first: r.u16(64),
      last: r.u16(66),
    };
  });
  program.axes =
    read("fvar", (r) => {
      if (r.u16(0) !== 1) throw new Error("Unsupported fvar major version");
      const offset = r.u16(4),
        count = r.u16(8),
        stride = r.u16(10);
      if (stride < 20 || count > 256) throw new Error("Invalid variation axis directory");
      r.require(offset, count * stride);
      return Array.from({ length: count }, (_, i) => {
        const at = offset + i * stride,
          min = r.fixed(at + 4),
          normal = r.fixed(at + 8),
          max = r.fixed(at + 12);
        if (min > normal || normal > max)
          throw new Error("Variation axis default outside design range");
        return {
          tag: r.signature(at),
          min,
          default: normal,
          max,
          hidden: !!(r.u16(at + 16) & 1),
          name: bestName(program.names, r.u16(at + 18)),
        };
      });
    }) ?? [];
  const cmap = read("cmap", readUnicodeCmap);
  if (cmap) {
    program.cmap = cmap.records;
    program.selectedCmap = cmap.preferred;
  }
  const glyphData = dir.views.get("glyf");
  const outlines =
    head && glyphs !== null && glyphData
      ? read("loca", (r) => trueTypeOutlines(r, glyphData, glyphs, head.loca))
      : null;
  const metrics =
    horizontal && glyphs !== null
      ? read("hmtx", (r) => {
          const n = horizontal.longMetrics;
          if (!n || n > glyphs) throw new Error("Invalid count of long horizontal metrics");
          r.require(0, n * 4 + (glyphs - n) * 2);
          return (glyph: number) => ({
            advance: r.u16(Math.min(glyph, n - 1) * 4),
            bearing: r.i16(glyph < n ? glyph * 4 + 2 : n * 4 + (glyph - n) * 2),
          });
        })
      : null;
  for (const character of new Set(text)) {
    const code = character.codePointAt(0)!;
    const info: FontCharacter = {
      code,
      character,
      glyph: null,
      present: null,
      advance: null,
      bearing: null,
      shape: null,
      requiredGlyphs: null,
    };
    program.characters.push(info);
    if (!cmap?.lookup) continue;
    try {
      const glyph = cmap.lookup(code);
      if (glyphs !== null && glyph >= glyphs)
        throw new Error("Unicode mapping refers to absent glyph " + glyph);
      info.glyph = glyph;
      info.present = glyph !== 0;
      if (metrics) Object.assign(info, metrics(glyph));
      if (outlines) {
        info.shape = outlines.shape(glyph);
        info.requiredGlyphs = outlines.closure(glyph);
      }
    } catch (e) {
      issues.push({
        table: "glyph U+" + code.toString(16).toUpperCase(),
        reason: e instanceof Error ? e.message : String(e),
      });
    }
  }
  return program;
}
