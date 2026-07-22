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
