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
