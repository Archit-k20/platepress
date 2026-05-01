import {
  PDFArray,
  PDFDict,
  PDFDocument,
  PDFHexString,
  PDFName,
  PDFStream,
  PDFString,
  type PDFObject,
} from "pdf-lib";
import { z } from "zod";
import { analyzePdf } from "./analyze.js";
import {
  asDict,
  asName,
  asNumber,
  boolAt,
  dictAt,
  elements,
  entry,
  filters,
  numberAt,
  numbers,
  resource,
  streamBytes,
} from "./objects.js";
import { describeColor } from "./resources.js";
import {
  packedRowBytes,
  rasterPixels,
  undoPrediction,
  type Predictor,
  type RasterLayout,
  type SampleDepth,
} from "./predictors.js";
import type { ImageUse } from "./model.js";

const configSchema = z.strictObject({
  maxPixels: z.number().int().positive().max(256_000_000).default(20_000_000),
  maxDecodedBytes: z
    .number()
    .int()
    .positive()
    .max(256 * 1024 * 1024)
    .default(96 * 1024 * 1024),
  bins: z.number().int().min(2).max(256).default(16),
  inkLimit: z.number().min(0).max(400).default(300),
  pages: z.array(z.number().int().positive()).min(1).optional(),
});
export type RasterOptions = z.input<typeof configSchema>;
export interface ChannelStatistics {
  name: string;
  minimum: number;
  maximum: number;
  mean: number;
  histogram: number[];
}
export interface PixelInspection {
  width: number;
  height: number;
  bits: SampleDepth;
  decodedBytes: number;
  model: string;
  channels: ChannelStatistics[];
  paperWhite: number | null;
  neutral: number | null;
  inkCoverage: {
    maximumPercent: number;
    meanPercent: number;
    overLimit: number;
    limit: number;
    peak: { x: number; y: number; channels: number[] };
  } | null;
  stencil: { marked: number; clear: number } | null;
}
function depth(value: number | undefined): SampleDepth {
  if (value !== 1 && value !== 2 && value !== 4 && value !== 8 && value !== 16)
    throw new Error("Unsupported sample depth " + value);
  return value;
}
function prediction(dict: PDFDict) {
  const chain = filters(dict),
    all = entry(dict, "DecodeParms");
  const parms = all instanceof PDFArray ? elements(all) : [all];
  let result: Predictor = { code: 1, columns: 1, colors: 1, bits: 8 };
  for (const [i, obj] of parms.entries()) {
    const d = asDict(obj),
      code = numberAt(d, "Predictor") ?? 1;
    if (code === 1) continue;
    if (i !== chain.length - 1 || !["FlateDecode", "LZWDecode"].includes(chain[i]))
      throw new Error("Prediction before final compression filter is unsupported");
    result = {
      code,
      columns: numberAt(d, "Columns") ?? 1,
      colors: numberAt(d, "Colors") ?? 1,
      bits: depth(numberAt(d, "BitsPerComponent") ?? 8),
    };
  }
  return result;
}
function colorObject(value: PDFObject | undefined, resources: PDFDict | undefined) {
  const visited = new Set<PDFObject>();
  while (value instanceof PDFName) {
    const name = asName(value)!;
    const alias = resource(resources, "ColorSpace", name);
    if (!alias) break;
    if (visited.has(value)) throw new Error("Cyclic image color-space alias");
    visited.add(value);
    value = alias;
  }
  return value;
}
function channelLabels(family: string, channels: number, inks: string[]) {
  if (family === "DeviceCMYK") return ["Cyan", "Magenta", "Yellow", "Black"];
  if (family === "DeviceRGB") return ["Red", "Green", "Blue"];
  if (family === "DeviceGray") return ["Gray"];
  if (family === "Stencil") return ["Mask"];
  if (inks.length === channels) return inks;
  return Array.from({ length: channels }, (_, i) => "Channel " + (i + 1));
}
function colorPlan(
  image: PDFStream,
  resources: PDFDict | undefined,
  bits: SampleDepth,
  mask: boolean
) {
  const raw = colorObject(entry(image.dict, "ColorSpace"), resources);
  const space = describeColor(raw, resources);
  const indexed = space.family === "Indexed",
    list = elements(raw);
  const output = indexed ? describeColor(colorObject(list[1], resources), resources) : space;
  const model = mask ? "Stencil" : output.family;
  if (
    !mask &&
    ![
      "DeviceCMYK",
      "DeviceGray",
      "DeviceRGB",
      "Separation",
      "DeviceN",
      "ICCBased",
      "CalGray",
      "CalRGB",
    ].includes(model)
  ) {
    throw new Error("Unsupported pixel interpretation for " + model);
  }
  const outChannels = mask ? 1 : output.channels;
  if (!outChannels || outChannels > 32)
    throw new Error("Image color space has unknown channel count");
  const channels = indexed ? 1 : outChannels,
    maxCode = 2 ** bits - 1;
  const pairs = numbers(entry(image.dict, "Decode"));
  if (entry(image.dict, "Decode") && (!pairs || pairs.length !== 2 * channels))
    throw new Error("Invalid image Decode array");
  const defaults = Array.from({ length: channels }, () => [0, indexed ? maxCode : 1]).flat();
  const ranges = pairs ?? defaults;
  let palette: Uint8Array | undefined,
    hi = 0;
  if (indexed) {
    const h = asNumber(list[2]);
    if (h === undefined || !Number.isInteger(h) || h < 0 || h > 255)
      throw new Error("Invalid Indexed hival");
    hi = h;
    const lookup = list[3],
      length = (hi + 1) * outChannels;
    if (lookup instanceof PDFStream) palette = streamBytes(lookup, length);
    else if (lookup instanceof PDFString || lookup instanceof PDFHexString)
      palette = lookup.asBytes();
    if (!palette || palette.length < length) throw new Error("Image palette truncated or missing");
  }
  if (model === "ICCBased") {
    const profile = asDict(elements(indexed ? colorObject(list[1], resources) : raw)[1]);
    const range = numbers(entry(profile, "Range"));
    if (range && range.some((v, i) => v !== i % 2))
      throw new Error("Non-unit ICC channel ranges cannot be summarized as normalized code values");
  }
  const labels = channelLabels(model, outChannels, output.colorants);
  return {
    model,
    labels,
    channels,
    convert: (input: readonly number[], out: number[]) => {
      if (palette) {
        const code = Math.max(
          0,
          Math.min(hi, Math.round(ranges[0] + (input[0] / maxCode) * (ranges[1] - ranges[0])))
        );
        for (let i = 0; i < outChannels; i++) out[i] = palette[code * outChannels + i] / 255;
      } else
        for (let i = 0; i < outChannels; i++) {
          out[i] = Math.min(
            1,
            Math.max(0, ranges[i * 2] + (input[i] / maxCode) * (ranges[i * 2 + 1] - ranges[i * 2]))
          );
        }
    },
  };
}
function inspectImage(
  image: PDFStream,
  resources: PDFDict | undefined,
  config: z.infer<typeof configSchema>,
  budget: { pixels: number; bytes: number }
): PixelInspection {
  const width = numberAt(image.dict, "Width") ?? 0,
    height = numberAt(image.dict, "Height") ?? 0;
  const pixelCount = width * height;
  if (
    !Number.isSafeInteger(pixelCount) ||
    width < 1 ||
    height < 1 ||
    !Number.isInteger(width) ||
    !Number.isInteger(height)
  )
    throw new Error("Invalid image dimensions");
  if (pixelCount > budget.pixels) throw new Error("Job pixel budget exceeded");
  const mask = boolAt(image.dict, "ImageMask") ?? false,
    bits = depth(numberAt(image.dict, "BitsPerComponent") ?? (mask ? 1 : undefined));
  if (mask && bits !== 1) throw new Error("Stencil must contain one-bit samples");
  const plan = colorPlan(image, resources, bits, mask);
  const layout: RasterLayout = { width, height, channels: plan.channels, bits };
  const expected = packedRowBytes(width, plan.channels, bits) * height;
  if (expected > budget.bytes) throw new Error("Job decoded image byte budget exceeded");
  const predictor = prediction(image.dict);
  const rows =
    predictor.code >= 10
      ? expected / packedRowBytes(predictor.columns, predictor.colors, predictor.bits)
      : 0;
  if (!Number.isInteger(rows)) throw new Error("PNG predictor dimensions disagree");
  const data = undoPrediction(streamBytes(image, expected + rows), predictor, expected);
  budget.pixels -= pixelCount;
  budget.bytes -= expected;
  const channels = plan.labels.map((name) => ({
    name,
    minimum: 1,
    maximum: 0,
    mean: 0,
    histogram: Array<number>(config.bins).fill(0),
  }));
  const out = Array<number>(channels.length);
  const additive = plan.model === "DeviceRGB" || plan.model === "DeviceGray";
  const ink = plan.model === "DeviceCMYK";
  let marked = 0,
    paper = 0,
    neutral = 0,
    sumCoverage = 0,
    maximum = -1,
    overLimit = 0;
  let peak = { x: 0, y: 0, channels: [] as number[] };
  rasterPixels(layout, data, (x, y, input) => {
    plan.convert(input, out);
    let total = 0;
    for (let i = 0; i < channels.length; i++) {
      const value = out[i],
        s = channels[i];
      s.minimum = Math.min(s.minimum, value);
      s.maximum = Math.max(s.maximum, value);
      s.mean += value;
      s.histogram[Math.min(config.bins - 1, Math.floor(value * config.bins))]++;
      total += value;
    }
    if (mask && out[0] === 0) marked++;
    if (ink) {
      if (total === 0) paper++;
      const percent = total * 100;
      sumCoverage += percent;
      if (percent > maximum) {
        maximum = percent;
        peak = { x, y, channels: [...out] };
      }
      if (percent > config.inkLimit) overLimit++;
    } else if (additive) {
      if (out.every((v) => v === 1)) paper++;
      if (out.every((v) => v === out[0])) neutral++;
    }
  });
  for (const c of channels) c.mean /= pixelCount;
  return {
    width,
    height,
    bits,
    model: plan.model,
    decodedBytes: expected,
    channels,
    paperWhite: ink || additive ? paper : null,
    neutral: additive ? neutral : null,
    inkCoverage: ink
      ? {
          maximumPercent: maximum,
          meanPercent: sumCoverage / pixelCount,
          overLimit,
          limit: config.inkLimit,
          peak,
        }
      : null,
    stencil: mask ? { marked, clear: pixelCount - marked } : null,
  };
}
export interface RasterEntry {
  page: number;
  path: string;
  occurrences: number;
  inline: boolean;
  facts: PixelInspection | null;
  reason: string | null;
}
export async function inspectRasters(bytes: Uint8Array, options: unknown = {}) {
  const config = configSchema.parse(options);
  const facts = await analyzePdf(bytes, config.pages ? { pages: config.pages } : {});
  const pdf = await PDFDocument.load(bytes, { updateMetadata: false });
  const entries: RasterEntry[] = [],
    budget = { pixels: config.maxPixels, bytes: config.maxDecodedBytes };
  let processComplete = facts.issues.every((i) => !i.incomplete);
  const cache = new WeakMap<
    PDFStream,
    Map<PDFDict | undefined, { result: PixelInspection | null; reason: string | null }>
  >();
  for (const page of facts.pages) {
    if (page.issues.some((i) => i.incomplete)) processComplete = false;
    const uses = new Map<string, ImageUse[]>();
    for (const image of page.images) {
      const key = image.inline ? image.path + "@" + image.offset : image.path;
      const group = uses.get(key);
      if (group) group.push(image);
      else uses.set(key, [image]);
    }
    for (const [path, usesAt] of uses) {
      const sample = usesAt[0],
        record: RasterEntry = {
          page: page.number,
          path,
          occurrences: usesAt.length,
          inline: sample.inline,
          facts: null,
          reason: null,
        };
      entries.push(record);
      if (sample.inline) {
        record.reason = "Inline-image pixel payload is unavailable";
        continue;
      }
      let resources = pdf.getPage(page.number - 1).node.Resources(),
        image: PDFStream | undefined;
      // Resolve names with the precise path collected during the graphics walk.
      const segments = path.slice(5).split("/").map(decodeURIComponent);
      for (const [i, segment] of segments.entries()) {
        const obj = resource(resources, "XObject", segment);
        if (!(obj instanceof PDFStream)) break;
        if (i === segments.length - 1) {
          image = obj;
          break;
        }
        resources = dictAt(obj.dict, "Resources") ?? resources;
      }
      if (!image) {
        record.reason = "Image resource cannot be located";
        continue;
      }
      let byContext = cache.get(image);
      if (!byContext) cache.set(image, (byContext = new Map()));
      let result = byContext.get(resources);
      if (!result) {
        let data: PixelInspection | null = null,
          reason: string | null = null;
        try {
          data = inspectImage(image, resources, config, budget);
        } catch (e) {
          reason = e instanceof Error ? e.message : String(e);
        }
        result = { result: data, reason };
        byContext.set(resources, result);
      }
      record.facts = result.result;
      record.reason = result.reason;
    }
  }
  return {
    sha256: facts.sha256,
    complete: processComplete && entries.every((e) => e.facts !== null),
    entries,
    pixelsDecoded: config.maxPixels - budget.pixels,
    bytesDecoded: config.maxDecodedBytes - budget.bytes,
  };
}
