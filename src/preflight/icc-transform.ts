import { inspectIcc, type IccReport } from "./icc.js";
import { IccReader } from "./icc-reader.js";
import { evaluateCurve, readCurve } from "./icc-tags.js";
import {
  normalizedGrid,
  sampleChannelTables,
  validateTuple,
  type GridInterpolation,
} from "./clut.js";
import { distribution } from "./color-difference.js";

interface CompiledStage {
  name: string;
  apply: (values: readonly number[]) => number[];
}
export interface LutTransform {
  profileId: string;
  signature: string;
  type: string;
  interpolation: GridInterpolation;
  inputs: number;
  outputs: number;
  stages: string[];
  evaluate: (input: readonly number[]) => number[];
  trace: (input: readonly number[]) => { stage: string; output: number[] }[];
}
const clamp = (x: number) => Math.max(0, Math.min(1, x));
function matrixStage(r: IccReader, at: number, translate: boolean): CompiledStage {
  const elements = Array.from({ length: translate ? 12 : 9 }, (_, i) => r.fixed(at + 4 * i));
  return {
    name: "matrix",
    apply: (input) => {
      validateTuple(input, 3, "Matrix");
      return [0, 1, 2].map((i) =>
        clamp(
          input[0] * elements[i * 3] +
            input[1] * elements[i * 3 + 1] +
            input[2] * elements[i * 3 + 2] +
            (translate ? elements[i + 9] : 0)
        )
      );
    },
  };
}
function curveStage(block: IccReader, count: number, name: string): CompiledStage {
  let offset = 0;
  const curves = Array.from({ length: count }, () => {
    const r = block.sub(offset, block.bytes.length - offset, name);
    let size: number;
    if (r.signature(0) === "curv") size = 12 + r.u32(8) * 2;
    else if (r.signature(0) === "para") {
      const n = [1, 3, 4, 5, 7][r.u16(8)];
      if (!n) throw new Error("Invalid parametric curve in " + name);
      size = 12 + n * 4;
    } else throw new Error("Unrecognized embedded curve in " + name);
    const curve = readCurve(r.sub(0, size, name));
    offset += Math.ceil(size / 4) * 4;
    return curve;
  });
  return {
    name,
    apply: (input) => {
      validateTuple(input, count, name);
      return curves.map((curve, i) => clamp(evaluateCurve(curve, input[i])));
    },
  };
}
function classicLut(block: IccReader, profile: IccReport, tag: string, method: GridInterpolation) {
  const type = block.signature(0),
    inputs = block.u8(8),
    outputs = block.u8(9),
    grid = block.u8(10);
  const precision = type === "mft1" ? 1 : 2;
  const inCount = precision === 1 ? 256 : block.u16(48),
    outCount = precision === 1 ? 256 : block.u16(50);
  const tables = precision === 1 ? 48 : 52,
    clut = tables + inputs * inCount * precision,
    finish = clut + grid ** inputs * outputs * precision;
  const gridData = normalizedGrid(
    block,
    clut,
    Array(inputs).fill(grid),
    outputs,
    precision,
    method
  );
  const stages: CompiledStage[] = [];
  const isXyzInput = tag.startsWith("B2A") && profile.pcs === "XYZ ";
  if (isXyzInput) {
    if (inputs !== 3) throw new Error("An XYZ-input matrix requires three input channels");
    stages.push(matrixStage(block, 12, false));
  } else {
    for (let i = 0; i < 9; i++)
      if (block.fixed(12 + 4 * i) !== (i % 4 === 0 ? 1 : 0))
        throw new Error("Nonidentity classic LUT matrix on non-PCSXYZ input");
  }
  stages.push(
    { name: "input tables", apply: sampleChannelTables(block, tables, inputs, inCount, precision) },
    { name: "CLUT", apply: gridData.sample },
    {
      name: "output tables",
      apply: sampleChannelTables(block, finish, outputs, outCount, precision),
    }
  );
  return stages;
}
function pipeline(block: IccReader, method: GridInterpolation) {
  const forward = block.signature(0) === "mAB ",
    inputs = block.u8(8),
    outputs = block.u8(9);
  const aCount = forward ? inputs : outputs,
    bCount = forward ? outputs : inputs;
  const offsets = [12, 16, 20, 24, 28].map((i) => block.u32(i));
  const [b, matrix, m, clut, a] = offsets;
  if (!b) throw new Error("ICC pipeline is missing mandatory B curves");
  if (!!matrix !== !!m || !!clut !== !!a)
    throw new Error("ICC pipeline has an incomplete stage pair");
  if (matrix && bCount !== 3) throw new Error("ICC matrix stage needs three channels");
  if (!clut && inputs !== outputs) throw new Error("Channel count changes without a CLUT");
  function area(at: number, label: string) {
    if (at < 32 || at % 4) throw new Error("Invalid " + label + " stage offset");
    const successor = Math.min(...offsets.filter((x) => x > at), block.bytes.length);
    return block.sub(at, successor - at, label);
  }
  const stages: CompiledStage[] = [];
  if (a) stages.push(curveStage(area(a, "A curves"), aCount, "A curves"));
  if (clut) {
