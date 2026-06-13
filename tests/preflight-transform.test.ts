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
    write(3 * count + 8 + i, reverse ? 1 - i / (count - 1) : i / (count - 1));
  return profile(bytes);
}
it.each(["mft1", "mft2"] as const)(
  "interpolates %s tables in storage axis order and includes endpoint samples",
  (type) => {
    const transform = compileIccLut(cube(type), "A2B0");
    expect(transform.stages).toEqual(["input tables", "CLUT", "output tables"]);
    expect(transform.evaluate([0.3, 0.7, 0.9])[0]).toBeCloseTo(0.3, 9);
    expect(transform.evaluate([1, 0.5, 0.4])).toEqual([1]);
    expect(() => transform.evaluate([1, 0.5])).toThrow(/3 normalized/);
  }
);
it("distinguishes multilinear and simplex interpolation on a nonseparable four-node cell", () => {
  const reader = new IccReader(Uint8Array.of(0, 0, 0, 255));
  expect(normalizedGrid(reader, 0, [2, 2], 1, 1, "multilinear").sample([0.5, 0.5])).toEqual([0.25]);
  expect(normalizedGrid(reader, 0, [2, 2], 1, 1, "simplex").sample([0.5, 0.5])).toEqual([0.5]);
});
it("evaluates v4 shared curve arrays in forward and reverse stage order", () => {
  for (const [kind, tag] of [
    ["mAB ", "A2B1"],
    ["mBA ", "B2A2"],
  ]) {
    const bytes = Buffer.alloc(106);
    bytes.write(kind);
    bytes[8] = 1;
    bytes[9] = 1;
    bytes.writeUInt32BE(32, 12);
    bytes.writeUInt32BE(48, 24);
    bytes.writeUInt32BE(32, 28);
    bytes.write("curv", 32);
    bytes.writeUInt32BE(1, 40);
    bytes.writeUInt16BE(512, 44);
    bytes[48] = 2;
    bytes[64] = 1;
    bytes[68] = 255;
    bytes[69] = 0;
    const lut = compileIccLut(profile(bytes, tag), tag);
    expect(lut.stages).toEqual(
      kind === "mAB " ? ["A curves", "CLUT", "B curves"] : ["B curves", "CLUT", "A curves"]
    );
    expect(lut.evaluate([0.5])[0]).toBeCloseTo(0.5625);
  }
});
it("compares calibrated revisions on explicit tuples using signed encoded-channel changes", () => {
  const points = [
    [0, 0, 0],
    [1, 1, 1],
  ];
  const diff = compareIccLuts(cube("mft1"), cube("mft1", true), "A2B0", points);
  expect(diff.changes.map((c) => c.shift)).toEqual([[1], [-1]]);
  expect(diff.byChannel[0].signed.mean).toBe(0);
  expect(probeIccLut(cube("mft2"), "A2B0", points).samples[0].trace).toHaveLength(3);
  expect(() => compileIccLut(cube("mft2"), "B2A0")).toThrow(/Missing/);
});
