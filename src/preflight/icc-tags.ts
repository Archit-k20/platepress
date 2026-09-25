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
    case "mluc": {
      const count = r.u32(8),
        recordSize = r.u32(12);
      if (recordSize < 12) throw new Error("Localized string record is too short");
      const strings = offsets(r, 16, count, recordSize, 4096).map((at) => {
        const length = r.u32(at + 4),
          offset = r.u32(at + 8);
        if (offset < 16 + count * recordSize)
          throw new Error("Localized string overlaps directory");
        return {
          language: r.ascii(at, 2),
          country: r.ascii(at + 2, 2),
          text: r.utf16(offset, length),
        };
      });
      return { kind: "localized", strings };
    }
    case "XYZ ": {
      if ((r.bytes.length - 8) % 12) throw new Error("Incomplete XYZ tuple");
      return {
        kind: "xyz",
        values: offsets(r, 8, (r.bytes.length - 8) / 12, 12).map((at) => r.xyz(at)),
      };
    }
    case "sf32": {
      if ((r.bytes.length - 8) % 4) throw new Error("Incomplete fixed-point value");
      return {
        kind: "fixed",
        values: offsets(r, 8, (r.bytes.length - 8) / 4, 4).map((at) => r.fixed(at)),
      };
    }
    case "curv":
    case "para":
      return { kind: "curve", curve: readCurve(r) };
    case "sig ":
      return { kind: "signature", value: r.signature(8) };
    case "chrm": {
      const n = r.u16(8),
        colorant = r.u16(10);
      return {
        kind: "chromaticity",
        colorant,
        coordinates: offsets(r, 12, n, 8).map((at) => [r.u32(at) / 65536, r.u32(at + 4) / 65536]),
      };
    }
    case "clrt": {
      const count = r.u32(8),
        entries = offsets(r, 12, count, 38).map((at) => ({
          name: cstring(r.ascii(at, 32)),
          pcs: [r.u16(at + 32), r.u16(at + 34), r.u16(at + 36)],
        }));
      return { kind: "colorants", entries };
    }
    case "clro": {
      const mapping = offsets(r, 12, r.u32(8), 1, 16).map((at) => r.u8(at));
      if (new Set(mapping).size !== mapping.length || mapping.some((n) => n >= mapping.length))
        throw new Error("Invalid colorant permutation");
      return { kind: "colorant-order", mapping };
    }
    case "ncl2": {
      const count = r.u32(12),
        deviceCoordinates = r.u32(16);
      if (deviceCoordinates > 15) throw new Error("Too many device color coordinates");
      const prefix = cstring(r.ascii(20, 32)),
        suffix = cstring(r.ascii(52, 32));
      const swatches = offsets(r, 84, count, 38 + 2 * deviceCoordinates, 65535).map((at) => {
        const name = prefix + cstring(r.ascii(at, 32)) + suffix;
        const pcs: [number, number, number] = [r.u16(at + 32), r.u16(at + 34), r.u16(at + 36)];
        const device = Array.from(
          { length: deviceCoordinates },
          (_, i) => r.u16(at + 38 + i * 2) / 65535
        );
        return { name, pcs, device };
      });
      return { kind: "named", prefix, suffix, deviceCoordinates, swatches };
    }
    case "mft1":
    case "mft2": {
      const inputChannels = r.u8(8),
        outputChannels = r.u8(9),
        points = r.u8(10);
      if (
        !inputChannels ||
        inputChannels > 15 ||
        !outputChannels ||
        outputChannels > 15 ||
        points < 2
      )
        throw new Error("Invalid CLUT dimensions");
      const high = type === "mft2",
        inputEntries = high ? r.u16(48) : 256,
        outputEntries = high ? r.u16(50) : 256;
      if (inputEntries < 2 || outputEntries < 2) throw new Error("Invalid LUT table sizes");
      const entries =
        inputChannels * inputEntries +
        points ** inputChannels * outputChannels +
        outputChannels * outputEntries;
      r.require(high ? 52 : 48, entries * (high ? 2 : 1));
      return {
        kind: "lut",
        inputChannels,
        outputChannels,
        grid: Array(inputChannels).fill(points),
        inputEntries,
        outputEntries,
        precisionBits: high ? 16 : 8,
        matrix: offsets(r, 12, 9, 4).map((at) => r.fixed(at)),
      };
    }
    case "mAB ":
    case "mBA ": {
      const inputChannels = r.u8(8),
        outputChannels = r.u8(9);
      if (!inputChannels || inputChannels > 15 || !outputChannels || outputChannels > 15)
        throw new Error("Invalid pipeline channel count");
      const stages = ["B curves", "matrix", "M curves", "CLUT", "A curves"].flatMap((name, i) => {
        const offset = r.u32(12 + i * 4);
        if (!offset) return [];
        if (offset < 32 || offset % 4) throw new Error("Invalid pipeline stage offset");
        r.require(offset, 8);
        return [{ name, offset }];
      });
      return {
        kind: "pipeline",
        inputChannels,
        outputChannels,
        stages: type === "mAB " ? stages.reverse() : stages,
      };
    }
    case "meas":
      return {
        kind: "measurement",
        observer: r.u32(8),
        backing: r.xyz(12),
        geometry: r.u32(24),
        flare: r.u32(28) / 65536,
        illuminant: r.u32(32),
      };
    case "view":
      return {
        kind: "viewing",
        illuminant: r.xyz(8),
        surround: r.xyz(20),
        illuminantType: r.u32(32),
      };
    default:
      return { kind: "opaque", type };
  }
}
