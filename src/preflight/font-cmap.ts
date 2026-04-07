import { BinaryReader } from "./binary-reader.js";
export interface CmapRecord {
  platform: number;
  encoding: number;
  offset: number;
  format: number;
  unicode: boolean;
  supported: boolean;
}
type Mapping = (code: number) => number;
function firstEndingAtOrAfter(count: number, value: number, end: (i: number) => number) {
  let lo = 0,
    hi = count;
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (end(mid) < value) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}
function compile(r: BinaryReader, format: number): Mapping {
  if (format === 0) {
    r.require(6, 256);
    return (code) => (code <= 255 ? r.u8(6 + code) : 0);
  }
  if (format === 6 || format === 10) {
    const first = format === 6 ? r.u16(6) : r.u32(12),
      n = format === 6 ? r.u16(8) : r.u32(16);
    const base = format === 6 ? 10 : 20;
    r.require(base, n * 2);
    return (code) => (code >= first && code < first + n ? r.u16(base + (code - first) * 2) : 0);
  }
  if (format === 12 || format === 13) {
    const n = r.u32(12);
    r.require(16, n * 12);
    let previous = -1;
    for (let i = 0; i < n; i++) {
      const at = 16 + i * 12,
        lo = r.u32(at),
        hi = r.u32(at + 4);
      if (lo <= previous || hi < lo || hi > 0x10ffff)
        throw new Error("Invalid cmap Unicode group ordering");
      previous = hi;
    }
    return (code) => {
      const i = firstEndingAtOrAfter(n, code, (k) => r.u32(20 + k * 12));
      if (i === n) return 0;
      const pos = 16 + i * 12,
        first = r.u32(pos);
      if (code < first) return 0;
      return r.u32(pos + 8) + (format === 12 ? code - first : 0);
    };
  }
  if (format !== 4) throw new Error("Unsupported Unicode cmap format " + format);
  const twice = r.u16(6),
    segments = twice / 2;
  if (!Number.isInteger(segments) || segments < 1)
    throw new Error("Invalid format 4 segment count");
  const ends = 14,
    starts = 16 + twice,
    deltas = starts + twice,
    offsets = deltas + twice;
  r.require(offsets, twice);
  let previous = -1;
  for (let i = 0; i < segments; i++) {
    const lo = r.u16(starts + 2 * i),
      hi = r.u16(ends + 2 * i);
    if (lo > hi || lo <= previous) throw new Error("Invalid format 4 cmap ordering");
    previous = hi;
  }
  if (previous !== 65535) throw new Error("Format 4 cmap lacks terminal segment");
  return (code) => {
    if (code > 65535) return 0;
    const seg = firstEndingAtOrAfter(segments, code, (i) => r.u16(ends + 2 * i));
    if (seg === segments) return 0;
    const start = r.u16(starts + seg * 2);
    if (code < start) return 0;
    const delta = r.i16(deltas + seg * 2),
      self = offsets + seg * 2,
      range = r.u16(self);
    if (!range) return (code + delta) & 65535;
    if (range % 2) throw new Error("Unaligned glyph ID in cmap");
    const glyph = r.u16(self + range + (code - start) * 2);
    return glyph ? (glyph + delta) & 65535 : 0;
  };
}
function priority(r: CmapRecord) {
  if (!r.unicode || !r.supported) return -1;
  const wide = r.format === 12 || r.format === 13 || r.format === 10;
  return (
    (wide ? 100 : 0) +
    (r.platform === 3 ? 10 : 0) +
    ({ 12: 6, 4: 5, 10: 4, 6: 3, 13: 2, 0: 1 }[r.format] ?? 0)
  );
}
export function readUnicodeCmap(table: BinaryReader) {
  if (table.u16(0) !== 0) throw new Error("Unsupported cmap table version");
  const count = table.u16(2);
  table.require(4, count * 8);
  const records: CmapRecord[] = Array.from({ length: count }, (_, i) => {
    const at = 4 + i * 8,
      platform = table.u16(at),
      encoding = table.u16(at + 2),
      offset = table.u32(at + 4);
    const format = table.u16(offset);
    return {
      platform,
      encoding,
      offset,
      format,
      unicode: platform === 0 || (platform === 3 && [1, 10].includes(encoding)),
      supported: [0, 4, 6, 10, 12, 13].includes(format),
    };
  });
  const preferred = [...records]
    .filter((r) => priority(r) >= 0)
    .sort((a, b) => priority(b) - priority(a))[0];
  if (!preferred) return { records, preferred: null, lookup: null };
  const at = preferred.offset,
    size = preferred.format <= 6 ? table.u16(at + 2) : table.u32(at + 4);
  const mapping = compile(
    table.sub(at, size, "Unicode cmap " + preferred.format),
    preferred.format
  );
  return {
    records,
    preferred,
    lookup: (code: number) => {
      if (
        !Number.isInteger(code) ||
        code < 0 ||
        code > 0x10ffff ||
        (code >= 0xd800 && code <= 0xdfff)
      )
        throw new Error("Invalid Unicode scalar");
      return mapping(code);
    },
  };
}
