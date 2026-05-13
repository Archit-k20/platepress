import { z } from "zod";

const limit = z.number().finite().nonnegative();
const dimensions = z.strictObject({
  width: limit.positive(),
  height: limit.positive(),
  allowQuarterTurn: z.boolean().default(false),
});
const level = z.enum(["off", "info", "warning", "error"]);
const uniform = z.enum(["ignore", "match-first"]);
export const ruleNames = [
  "analysis-incomplete",
  "malformed-content",
  "empty-page",
  "unsupported-user-unit",
  "invalid-page-box",
  "box-outside-media",
  "trim-outside-crop",
  "bleed-outside-crop",
  "explicit-trim",
  "insufficient-bleed",
  "inconsistent-trim",
  "unexpected-trim",
  "invalid-rotation",
  "printable-annotation",
  "missing-output-intent",
  "missing-output-profile",
  "font-unembedded",
  "font-no-unicode",
  "small-text",
  "thin-stroke",
  "hairline",
  "color-space",
  "unknown-color",
  "process-ink",
  "registration-color",
  "spot-color",
  "ink-coverage",
  "transparency",
  "image-density",
  "image-bit-depth",
  "image-transform",
  "interpolated-image",
  "image-mask",
  "page-count",
  "document-size",
  "hidden-text",
  "white-overprint",
] as const;
export type RuleName = (typeof ruleNames)[number];
const profileSchema = z.strictObject({
  name: z.string().trim().min(1).max(128),
  minimumPpi: limit.max(10000).default(200),
  minimumMaskPpi: limit.max(10000).default(600),
  minimumImageBits: z.number().int().min(1).max(16).default(1),
  minimumTextPt: limit.max(100).default(4),
  minimumStrokePt: limit.max(10).default(0.12),
  minimumBleedPt: limit.max(100).default(0),
  boxTolerancePt: limit.max(10).default(0.1),
  maximumInkPercent: limit.max(400).default(320),
  maxPages: z.number().int().min(1).nullable().default(null),
  maxBytes: z.number().int().min(1).nullable().default(null),
  uniformTrim: uniform.default("ignore"),
  expectedTrim: dimensions.nullable().default(null),
  explicitTrim: z.boolean().default(false),
  requireOutputIntent: z.boolean().default(false),
  requireOutputProfile: z.boolean().default(false),
  allowedColorSpaces: z.array(z.string().min(1)).min(1).nullable().default(null),
  allowedSpotColors: z.array(z.string().min(1)).nullable().default(null),
  requireUnicode: z.boolean().default(false),
  overrides: z.partialRecord(z.enum(ruleNames), level).default({}),
});
export type PreflightProfile = z.infer<typeof profileSchema>;
const presets = {
  proof: {
    name: "proof",
    minimumPpi: 110,
    minimumMaskPpi: 300,
    minimumTextPt: 0,
    minimumStrokePt: 0,
    overrides: { "font-unembedded": "info", transparency: "info", hairline: "info" },
  },
  production: { name: "production" },
  offset: {
    name: "offset",
    minimumPpi: 300,
    minimumMaskPpi: 900,
    minimumBleedPt: 8.5,
    minimumStrokePt: 0.2,
    explicitTrim: true,
    requireOutputIntent: true,
    requireOutputProfile: true,
    allowedColorSpaces: [
      "DeviceGray",
      "DeviceCMYK",
      "ICCBased",
      "Separation",
      "DeviceN",
      "Indexed",
      "Pattern",
    ],
    overrides: { "font-unembedded": "error", "color-space": "error", "explicit-trim": "error" },
  },
};

export function parseProfile(input: unknown = "production"): PreflightProfile {
  if (typeof input === "string") {
    if (!Object.hasOwn(presets, input)) throw new Error("Unknown preflight profile: " + input);
    return profileSchema.parse(presets[input as keyof typeof presets]);
  }
  return profileSchema.parse(input);
}
