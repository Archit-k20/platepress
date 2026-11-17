import { BinaryReader } from "./binary-reader.js";

export interface GlyphShape {
  id: number;
  start: number;
  length: number;
  kind: "empty" | "simple" | "compound";
  contours: number | null;
  points: number | null;
  box: { left: number; bottom: number; right: number; top: number } | null;
  instructionBytes: number;
  components: {
    id: number;
    translation: [number, number] | null;
    pointMatch: [number, number] | null;
    matrix: [number, number, number, number];
    useMetrics: boolean;
  }[];
}
function signed8(byte: number) {
  return byte & 128 ? byte - 256 : byte;
}
function simpleShape(r: BinaryReader, contours: number) {
  r.require(10, contours * 2 + 2);
  let last = -1;
  for (let i = 0; i < contours; i++) {
    const n = r.u16(10 + 2 * i);
    if (n <= last) throw new Error("TrueType contour endpoints do not increase");
    last = n;
  }
  const points = last + 1,
    position = 10 + contours * 2,
    instructionBytes = r.u16(position);
  r.require(position + 2, instructionBytes);
  let cursor = position + 2 + instructionBytes,
    xBytes = 0,
    yBytes = 0,
    seen = 0;
  while (seen < points) {
    const flag = r.u8(cursor++),
      repeat = flag & 8 ? r.u8(cursor++) + 1 : 1;
    if (seen + repeat > points) throw new Error("Repeated glyph flags exceed contour point count");
    xBytes += repeat * (flag & 2 ? 1 : flag & 16 ? 0 : 2);
    yBytes += repeat * (flag & 4 ? 1 : flag & 32 ? 0 : 2);
    seen += repeat;
  }
  r.require(cursor, xBytes + yBytes);
  return { points, instructionBytes };
}
function compoundShape(r: BinaryReader, maxGlyphs: number) {
  const components: GlyphShape["components"] = [];
  let cursor = 10,
    more = true,
    hasInstructions = false;
  while (more) {
    if (components.length >= 65535) throw new Error("Too many components in compound glyph");
    const flag = r.u16(cursor),
      id = r.u16(cursor + 2);
    cursor += 4;
    if (id >= maxGlyphs) throw new Error("Compound glyph references an absent glyph");
    const xy = !!(flag & 2),
      words = !!(flag & 1);
    const args: [number, number] = words
      ? [xy ? r.i16(cursor) : r.u16(cursor), xy ? r.i16(cursor + 2) : r.u16(cursor + 2)]
      : [
          xy ? signed8(r.u8(cursor)) : r.u8(cursor),
          xy ? signed8(r.u8(cursor + 1)) : r.u8(cursor + 1),
        ];
    cursor += words ? 4 : 2;
    let matrix: [number, number, number, number] = [1, 0, 0, 1];
    const shapes = [8, 64, 128].filter((bit) => flag & bit);
    if (shapes.length > 1) throw new Error("Conflicting compound glyph matrix encodings");
    const fixed = () => {
      const value = r.i16(cursor) / 16384;
      cursor += 2;
      return value;
    };
    if (flag & 8) {
      const scale = fixed();
      matrix = [scale, 0, 0, scale];
    }
    if (flag & 64) matrix = [fixed(), 0, 0, fixed()];
    if (flag & 128) matrix = [fixed(), fixed(), fixed(), fixed()];
    components.push({
      id,
      translation: xy ? args : null,
      pointMatch: xy ? null : args,
      matrix,
      useMetrics: !!(flag & 512),
    });
    hasInstructions ||= !!(flag & 256);
    more = !!(flag & 32);
  }
  const instructionBytes = hasInstructions ? r.u16(cursor) : 0;
  if (hasInstructions) r.require(cursor + 2, instructionBytes);
  return { components, instructionBytes };
}
export function trueTypeOutlines(
  loca: BinaryReader,
  glyf: BinaryReader,
  glyphCount: number,
  format: number
) {
  if (format !== 0 && format !== 1) throw new Error("Invalid loca index format");
  const size = format === 0 ? 2 : 4;
  loca.require(0, (glyphCount + 1) * size);
  const offsets = Array.from({ length: glyphCount + 1 }, (_, i) =>
    format === 0 ? loca.u16(i * 2) * 2 : loca.u32(i * 4)
  );
  if (offsets.some((v, i) => v > glyf.bytes.length || (i > 0 && v < offsets[i - 1])))
    throw new Error("Invalid glyph location ordering");
  const memo = new Map<number, GlyphShape>();
  function shape(id: number): GlyphShape {
    if (!Number.isInteger(id) || id < 0 || id >= glyphCount)
      throw new Error("Glyph index outside font");
    const previous = memo.get(id);
    if (previous) return previous;
    const start = offsets[id],
      length = offsets[id + 1] - start;
    const result: GlyphShape = {
      id,
      start,
      length,
      kind: "empty",
      contours: 0,
      points: 0,
      box: null,
      instructionBytes: 0,
      components: [],
    };
    if (length) {
      const r = glyf.sub(start, length, "glyph " + id),
        contours = r.i16(0);
      result.box = { left: r.i16(2), bottom: r.i16(4), right: r.i16(6), top: r.i16(8) };
      if (result.box.right < result.box.left || result.box.top < result.box.bottom)
        throw new Error("Glyph bounding box is reversed");
      if (contours >= 0) {
        const details = simpleShape(r, contours);
        Object.assign(result, { kind: "simple", contours, ...details });
      } else if (contours === -1) {
        const details = compoundShape(r, glyphCount);
        Object.assign(result, { kind: "compound", contours: null, points: null, ...details });
      } else throw new Error("Unsupported negative contour count");
    }
    memo.set(id, result);
    return result;
  }
  function closure(glyph: number) {
    const visited = new Set<number>(),
      stack = new Set<number>();
    function walk(id: number, depth: number) {
      if (stack.has(id)) throw new Error("Cycle in TrueType component graph at glyph " + id);
      if (depth > 64) throw new Error("Compound glyph depth exceeds 64");
      if (visited.has(id)) return;
      stack.add(id);
      for (const part of shape(id).components) walk(part.id, depth + 1);
      stack.delete(id);
      visited.add(id);
    }
    walk(glyph, 0);
    return [...visited];
  }
  return { shape, closure };
}
