import { IccReader } from "./icc-reader.js";

export type ToneCurve =
  | { kind: "identity" }
  | { kind: "gamma"; gamma: number }
  | { kind: "samples"; values: number[] }
  | { kind: "parametric"; functionType: number; parameters: number[] };
export interface LocalizedString {
  language: string;
  country: string;
  text: string;
}
export interface NamedSwatch {
  name: string;
  pcs: [number, number, number];
  device: number[];
}
export type IccTagValue =
  | { kind: "text"; text: string }
  | { kind: "localized"; strings: LocalizedString[] }
  | { kind: "xyz"; values: [number, number, number][] }
  | { kind: "fixed"; values: number[] }
  | { kind: "curve"; curve: ToneCurve }
  | { kind: "signature"; value: string }
  | { kind: "chromaticity"; colorant: number; coordinates: [number, number][] }
  | { kind: "colorants"; entries: { name: string; pcs: number[] }[] }
  | { kind: "colorant-order"; mapping: number[] }
  | {
      kind: "named";
      prefix: string;
      suffix: string;
      deviceCoordinates: number;
      swatches: NamedSwatch[];
    }
  | {
      kind: "lut";
      inputChannels: number;
      outputChannels: number;
      grid: number[];
      inputEntries: number;
      outputEntries: number;
      precisionBits: number;
      matrix: number[];
    }
  | {
      kind: "pipeline";
      inputChannels: number;
      outputChannels: number;
      stages: { name: string; offset: number }[];
    }
  | {
      kind: "measurement";
      observer: number;
      backing: number[];
      geometry: number;
      flare: number;
      illuminant: number;
    }
  | { kind: "viewing"; illuminant: number[]; surround: number[]; illuminantType: number }
  | { kind: "opaque"; type: string };
const cstring = (s: string) => s.split("\0", 1)[0];
function offsets(r: IccReader, start: number, count: number, step: number, limit = 262144) {
  if (count > limit) throw new Error(r.label + " contains too many entries");
  r.require(start, count * step);
  return Array.from({ length: count }, (_, i) => start + i * step);
}

export function readCurve(r: IccReader): ToneCurve {
  const type = r.signature(0);
  if (type === "curv") {
    const count = r.u32(8);
    if (!count) return { kind: "identity" };
    if (count === 1) return { kind: "gamma", gamma: r.u16(12) / 256 };
    return { kind: "samples", values: offsets(r, 12, count, 2).map((at) => r.u16(at) / 65535) };
  }
  if (type !== "para") throw new Error("Unsupported tone curve type " + type);
  const functionType = r.u16(8),
    parameterCount = [1, 3, 4, 5, 7][functionType];
  if (!parameterCount) throw new Error("Unknown parametric curve function " + functionType);
  return {
    kind: "parametric",
    functionType,
    parameters: offsets(r, 12, parameterCount, 4).map((at) => r.fixed(at)),
  };
}

export function evaluateCurve(curve: ToneCurve, input: number) {
  if (!Number.isFinite(input)) throw new Error("Nonfinite tone-curve sample");
  const x = Math.max(0, Math.min(1, input));
  switch (curve.kind) {
    case "identity":
      return x;
    case "gamma":
      return x ** curve.gamma;
    case "samples": {
      const at = x * (curve.values.length - 1),
        lo = Math.floor(at),
        hi = Math.min(lo + 1, curve.values.length - 1);
      return curve.values[lo] + (at - lo) * (curve.values[hi] - curve.values[lo]);
    }
    case "parametric": {
      const [g, a, b, c, d, e, f] = curve.parameters;
      switch (curve.functionType) {
        case 0:
          return x ** g;
        case 1:
          return x >= -b / a ? (a * x + b) ** g : 0;
        case 2:
          return x >= -b / a ? (a * x + b) ** g + c : c;
        case 3:
          return x >= d ? (a * x + b) ** g : c * x;
        case 4:
          return x >= d ? (a * x + b) ** g + e : c * x + f;
        default:
          throw new Error("Unknown tone-curve function");
      }
    }
  }
}
export function sampleCurve(curve: ToneCurve, count = 17) {
  if (!Number.isInteger(count) || count < 2 || count > 4096)
    throw new Error("Curve sample count must be 2 to 4096");
  return Array.from({ length: count }, (_, i) => ({
    input: i / (count - 1),
    output: evaluateCurve(curve, i / (count - 1)),
  }));
}
export function chooseLocalized(strings: LocalizedString[], language?: string, country?: string) {
  return (
    strings.find(
      (s) =>
        s.language.toLowerCase() === language?.toLowerCase() &&
        s.country.toUpperCase() === country?.toUpperCase()
    )?.text ??
    strings.find((s) => s.language.toLowerCase() === language?.toLowerCase())?.text ??
    strings.find((s) => s.language === "en")?.text ??
    strings[0]?.text ??
    ""
  );
}

export function decodeTag(r: IccReader): IccTagValue {
  const type = r.signature(0);
  switch (type) {
    case "text":
      return { kind: "text", text: cstring(r.ascii(8, r.bytes.length - 8)) };
    case "desc": {
      const count = r.u32(8);
      return { kind: "text", text: cstring(r.ascii(12, count)) };
    }
