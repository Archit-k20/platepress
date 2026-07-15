import { expect, it } from "vitest";
import { compileIccLut, compareIccLuts, probeIccLut } from "../src/preflight/index.js";
import { normalizedGrid } from "../src/preflight/clut.js";
import { IccReader } from "../src/preflight/icc-reader.js";
function profile(data: Buffer, tag = "A2B0") {
  const s = 144,
    record = Buffer.alloc(s + data.length);
  record.writeUInt32BE(record.length);
  record.write("acsp", 36);
  record[8] = 4;
  record.write("prtrRGB Lab ", 12);
  record.writeUInt32BE(1, 128);
  record.write(tag, 132);
  record.writeUInt32BE(s, 136);
  record.writeUInt32BE(data.length, 140);
  data.copy(record, s);
  return record;
}
function cube(type: "mft1" | "mft2", reverse = false) {
  const high = type === "mft2",
    width = high ? 2 : 1,
    count = high ? 2 : 256,
    start = high ? 52 : 48;
  const bytes = Buffer.alloc(start + (4 * count + 8) * width);
  bytes.write(type);
  bytes[8] = 3;
  bytes[9] = 1;
  bytes[10] = 2;
  [12, 28, 44].forEach((i) => bytes.writeInt32BE(65536, i));
  if (high) {
    bytes.writeUInt16BE(count, 48);
    bytes.writeUInt16BE(count, 50);
  }
  function write(at: number, x: number) {
    if (high) bytes.writeUInt16BE(Math.round(x * 65535), start + at * 2);
    else bytes[start + at] = Math.round(x * 255);
  }
  for (let channel = 0; channel < 3; channel++)
    for (let i = 0; i < count; i++) write(count * channel + i, i / (count - 1));
  for (let i = 0; i < 8; i++) write(3 * count + i, (i >> 2) & 1);
  for (let i = 0; i < count; i++)
