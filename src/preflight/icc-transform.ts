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
    const data = area(clut, "CLUT");
    const dimensions = Array.from({ length: inputs }, (_, i) => data.u8(i));
    const precision = data.u8(16);
    if (precision !== 1 && precision !== 2) throw new Error("Invalid ICC CLUT byte precision");
    const grid = normalizedGrid(data, 20, dimensions, outputs, precision, method);
    stages.push({ name: "CLUT", apply: grid.sample });
  }
  if (m) stages.push(curveStage(area(m, "M curves"), bCount, "M curves"));
  if (matrix) stages.push(matrixStage(area(matrix, "matrix"), 0, true));
  stages.push(curveStage(area(b, "B curves"), bCount, "B curves"));
  return forward ? stages : stages.reverse();
}
/** Evaluate encoded tag values. The caller controls the tag, interpolation and
 * PCS encoding; there is no automatic fallback between rendering intents. */
export function compileIccLut(
  bytes: Uint8Array,
  signature: string,
  method: GridInterpolation = "simplex"
): LutTransform {
  if (!/^([AB]2[BA][012])$/.test(signature) || signature[0] === signature[2])
    throw new Error("Expected an A2B or B2A tag for intent 0, 1 or 2");
  const profile = inspectIcc(bytes),
    tags = profile.tags.filter((t) => t.signature === signature);
  if (tags.length !== 1) throw new Error("Missing or ambiguous ICC transform " + signature);
  const tag = tags[0];
  if (!tag.value) throw new Error("ICC transform has invalid data");
  if (!["mft1", "mft2", "mAB ", "mBA "].includes(tag.type))
    throw new Error("Unsupported ICC transform type " + tag.type);
  if (
    (tag.type === "mAB " && signature.startsWith("B2A")) ||
    (tag.type === "mBA " && signature.startsWith("A2B"))
  )
    throw new Error("ICC pipeline direction differs from transform signature");
  const block = new IccReader(bytes).sub(tag.offset, tag.length, signature);
  const inputs = block.u8(8),
    outputs = block.u8(9);
  const stages = tag.type.startsWith("mf")
    ? classicLut(block, profile, signature, method)
    : pipeline(block, method);
  const walk = (input: readonly number[], onStage?: (name: string, values: number[]) => void) => {
    validateTuple(input, inputs, "ICC transform");
    let values = [...input];
    for (const step of stages) {
      values = step.apply(values);
      if (values.some((x) => !Number.isFinite(x)))
        throw new Error("ICC transform produced nonfinite values at " + step.name);
      onStage?.(step.name, values);
    }
    validateTuple(values, outputs, "ICC output");
    return values;
  };
  return {
    profileId: profile.sha256,
    signature,
    type: tag.type,
    interpolation: method,
    inputs,
    outputs,
    stages: stages.map((x) => x.name),
    evaluate: (input) => walk(input),
    trace: (input) => {
      const result: { stage: string; output: number[] }[] = [];
      walk(input, (stage, output) => result.push({ stage, output }));
      return result;
    },
  };
}
export function probeIccLut(
  bytes: Uint8Array,
  tag: string,
  samples: readonly number[][],
  method: GridInterpolation = "simplex"
) {
  if (!Array.isArray(samples) || !samples.length || samples.length > 16384)
    throw new Error("Supply one to 16,384 device or PCS tuples");
  const transform = compileIccLut(bytes, tag, method);
  if (method === "multilinear" && 2 ** transform.inputs * samples.length > 8_000_000)
    throw new Error("Multilinear probe exceeds evaluation budget");
  return {
    profile: transform.profileId,
    tag,
    method,
    inputs: transform.inputs,
    outputs: transform.outputs,
    stages: transform.stages,
    samples: samples.map((input) => {
      const trace = transform.trace(input);
      return { input: [...input], trace, output: trace[trace.length - 1].output };
    }),
  };
}
export function compareIccLuts(
  before: Uint8Array,
  after: Uint8Array,
  tag: string,
  samples: readonly number[][],
  method: GridInterpolation = "simplex"
) {
  const first = probeIccLut(before, tag, samples, method),
    second = probeIccLut(after, tag, samples, method);
  if (first.inputs !== second.inputs || first.outputs !== second.outputs)
    throw new Error("Compared ICC transforms have different channel dimensions");
  const changes = first.samples.map((s, i) => {
    const target = second.samples[i].output,
      shift = target.map((v, ch) => v - s.output[ch]);
    return {
      input: s.input,
      before: s.output,
      after: target,
      shift,
      maximumAbsolute: Math.max(...shift.map(Math.abs)),
    };
  });
  return {
    before: first.profile,
    after: second.profile,
    tag,
    method,
    changes,
    maximumAbsolute: distribution(changes.map((x) => x.maximumAbsolute)),
    byChannel: Array.from({ length: first.outputs }, (_, i) => ({
      channel: i + 1,
      signed: distribution(changes.map((x) => x.shift[i])),
    })),
  };
}
