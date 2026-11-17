import { PDFDict, PDFStream, type PDFObject } from "pdf-lib";
import { asDict, elements, entry, numberAt, numbers, streamBytes } from "./objects.js";
import { compileCalculator } from "./calculator.js";
export interface TintFunction {
  type: number;
  domain: number[];
  range: number[] | null;
  inputs: number;
  outputs: number;
  evaluate: (values: readonly number[]) => number[];
}
const clip = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));
const linear = (x: number, a: number, b: number, p: number, q: number) =>
  a === b ? p : p + ((x - a) * (q - p)) / (b - a);
function pairs(values: number[] | undefined, name: string) {
  if (!values || !values.length || values.length % 2 || values.length > 64)
    throw new Error("Invalid PDF function " + name);
  if (values.some((v, i) => i % 2 === 0 && v > values[i + 1]))
    throw new Error("Reversed PDF function " + name);
  return values;
}
function fixedArray(dict: PDFDict, key: string, wanted: number, fallback?: number[]) {
  const value = entry(dict, key),
    items = value ? numbers(value) : fallback;
  if (!items || items.length !== wanted) throw new Error("PDF function has invalid " + key);
  return items;
}
function bitSample(bytes: Uint8Array, bit: number, width: number) {
  let value = 0;
  while (width > 0) {
    const pos = Math.floor(bit / 8),
      off = bit % 8,
      n = Math.min(width, 8 - off);
    value = value * 2 ** n + ((bytes[pos] >>> (8 - off - n)) & ((1 << n) - 1));
    bit += n;
    width -= n;
  }
  return value;
}
function sampled(fn: PDFStream, domain: number[], range: number[]) {
  const inputs = domain.length / 2,
    outputs = range.length / 2;
  const sizes = fixedArray(fn.dict, "Size", inputs);
  if (inputs > 12 || sizes.some((x) => !Number.isSafeInteger(x) || x < 1))
    throw new Error("Unsupported sampled function dimensions");
  const bits = numberAt(fn.dict, "BitsPerSample") ?? 0;
  if (![1, 2, 4, 8, 12, 16, 24, 32].includes(bits))
    throw new Error("Invalid PDF function sample precision");
  if ((numberAt(fn.dict, "Order") ?? 1) !== 1)
    throw new Error("Cubic PDF sampled functions are unsupported");
  const encode = fixedArray(
    fn.dict,
    "Encode",
    inputs * 2,
    sizes.flatMap((x) => [0, x - 1])
  );
  const decode = fixedArray(fn.dict, "Decode", outputs * 2, range);
  const stride: number[] = [];
  let n = outputs;
  for (const size of sizes) {
    stride.push(n);
    n *= size;
  }
  const expected = Math.ceil((n * bits) / 8);
  if (!Number.isSafeInteger(expected) || expected > 32 * 1024 * 1024)
    throw new Error("Sampled function exceeds byte budget");
  const data = streamBytes(fn, expected);
  if (data.length !== expected) throw new Error("Short sampled function table");
  const max = 2 ** bits - 1;
  return (values: readonly number[]) => {
    let base = 0;
    const fractions = values.map((value, i) => {
      const coordinate = clip(
        linear(value, domain[2 * i], domain[2 * i + 1], encode[2 * i], encode[2 * i + 1]),
        0,
        sizes[i] - 1
      );
      const lo = Math.floor(coordinate);
      base += lo * stride[i];
      return coordinate - lo;
    });
    const result = Array<number>(outputs).fill(0);
    function accumulate(axis: number, node: number, weight: number) {
      if (!weight) return;
      if (axis === inputs) {
        for (let ch = 0; ch < outputs; ch++)
          result[ch] += (weight * bitSample(data, (node + ch) * bits, bits)) / max;
      } else {
        const f = fractions[axis];
        accumulate(axis + 1, node, weight * (1 - f));
        accumulate(axis + 1, node + stride[axis], weight * f);
      }
    }
    accumulate(0, base, 1);
    return result.map((v, i) => linear(v, 0, 1, decode[2 * i], decode[2 * i + 1]));
  };
}
export function compileTintFunction(object: PDFObject | undefined): TintFunction {
  return compile(object, new Set(), { nodes: 0, completed: new WeakMap() });
}
function compile(
  object: PDFObject | undefined,
  visited: Set<PDFObject>,
  budget: { nodes: number; completed: WeakMap<PDFObject, TintFunction> }
): TintFunction {
  if (!object || visited.has(object) || visited.size >= 32)
    throw new Error("Missing or recursive PDF function");
  const old = budget.completed.get(object);
  if (old) return old;
  if (++budget.nodes > 2048) throw new Error("PDF function graph exceeds node budget");
  const next = new Set(visited);
  next.add(object);
  const dict = asDict(object);
  if (!dict) throw new Error("Expected a PDF function dictionary");
  const type = numberAt(dict, "FunctionType"),
    domain = pairs(numbers(entry(dict, "Domain")), "Domain"),
    range = entry(dict, "Range") ? pairs(numbers(entry(dict, "Range")), "Range") : null;
  const inputs = domain.length / 2;
  let fn: (values: readonly number[]) => number[], outputs: number;
  if (type === 0) {
    if (!(object instanceof PDFStream) || !range)
      throw new Error("Sampled function needs a stream and range");
    outputs = range.length / 2;
    fn = sampled(object, domain, range);
  } else if (type === 2) {
    if (inputs !== 1) throw new Error("Exponential function requires one input");
    const c0 = numbers(entry(dict, "C0")) ?? [0],
      c1 = numbers(entry(dict, "C1")) ?? [1],
      exponent = numberAt(dict, "N");
    if (exponent === undefined || !c0.length || c0.length !== c1.length)
      throw new Error("Invalid exponential tint coefficients");
    outputs = c0.length;
    fn = ([x]) => c0.map((v, i) => v + x ** exponent * (c1[i] - v));
  } else if (type === 3) {
    if (inputs !== 1) throw new Error("Stitching function requires one input");
    const children = elements(entry(dict, "Functions"));
    if (!children.length || children.length > 512)
      throw new Error("Invalid stitching function count");
    const compiled = children.map((f) => compile(f, next, budget));
    outputs = compiled[0].outputs;
    if (compiled.some((f) => f.inputs !== 1 || f.outputs !== outputs))
      throw new Error("Stitching child function dimension mismatch");
    const bounds = [domain[0], ...fixedArray(dict, "Bounds", children.length - 1), domain[1]];
    if (bounds.some((x, i) => i > 0 && x <= bounds[i - 1]))
      throw new Error("Stitching bounds must strictly increase");
    const encode = fixedArray(dict, "Encode", children.length * 2);
    fn = ([x]) => {
      let i = 0;
      while (i + 1 < children.length && x >= bounds[i + 1]) i++;
      return compiled[i].evaluate([
        linear(x, bounds[i], bounds[i + 1], encode[i * 2], encode[i * 2 + 1]),
      ]);
    };
  } else if (type === 4) {
    if (!(object instanceof PDFStream) || !range)
      throw new Error("Calculator function needs stream and range");
    outputs = range.length / 2;
    fn = compileCalculator(Buffer.from(streamBytes(object, 65536)).toString("latin1"), outputs);
  } else throw new Error("Unsupported PDF function type " + type);
  if (range && range.length !== outputs * 2)
    throw new Error("Function range length differs from its output count");
  const result: TintFunction = {
    type,
    domain,
    range,
    inputs,
    outputs,
    evaluate: (input: readonly number[]) => {
      if (input.length !== inputs || !input.every(Number.isFinite))
        throw new Error("Function input dimension or value is invalid");
      const values = fn(input.map((x, i) => clip(x, domain[i * 2], domain[i * 2 + 1])));
      if (values.length !== outputs || !values.every(Number.isFinite))
        throw new Error("PDF function produced invalid result");
      return values.map((x, i) => (range ? clip(x, range[2 * i], range[2 * i + 1]) : x));
    },
  };
  budget.completed.set(object, result);
  return result;
}
