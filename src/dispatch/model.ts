import { z } from "zod";
import { stockroomId } from "../inventory/schema.js";
import type { BookBlock } from "../binding/structure.js";

const dimension = z.number().int().min(1000).max(5_000_000);
const natural = z.number().int().min(0).max(100_000_000);
const grams = natural.min(1);
const money = z.number().int().min(0).max(1_000_000_000);
export const base = z.strictObject({ width: dimension, depth: dimension });
export const volume = base.extend({ height: dimension });
export const productSchema = z.strictObject({
  id: stockroomId,
  width: dimension,
  depth: dimension,
  height: z.number().int().min(1).max(5_000_000),
  grams,
  rotate: z.boolean().default(true),
  maxStack: grams.default(100_000),
});
const bookPackaging = z.strictObject({
  faceWidthAllowance: natural.default(0),
  faceDepthAllowance: natural.default(0),
  heightAllowance: natural.default(0),
  coverGrams: natural,
  wrapGrams: natural.default(0),
  maxStack: grams,
  spine: z.enum(["nominal", "maximum"]).default("maximum"),
  rotate: z.boolean().default(true),
});
export function bookProduct(block: BookBlock, input: unknown) {
  const s = bookPackaging.parse(input);
  return productSchema.parse({
    id: block.job,
    width: block.trim.width + s.faceWidthAllowance,
    depth: block.trim.height + s.faceDepthAllowance,
    height: block.spine[s.spine] + s.heightAllowance,
    grams: Math.ceil(block.massMilligrams / 1000) + s.coverGrams + s.wrapGrams,
    rotate: s.rotate,
    maxStack: s.maxStack,
  });
}
export const cartonSchema = z
  .strictObject({
    id: stockroomId,
    inside: volume,
    outside: volume,
    tareGrams: natural,
    maxGrossGrams: grams,
    sidePad: natural.default(0),
    endPad: natural.default(0),
    headPad: natural.default(0),
    footPad: natural.default(0),
    gap: natural.default(0),
    stackSeparator: natural.default(0),
    cost: money.default(0),
  })
  .superRefine((b, ctx) => {
    if (
      ["width", "depth", "height"].some(
        (k) => b.inside[k as keyof typeof b.inside] > b.outside[k as keyof typeof b.outside]
      )
    )
      ctx.addIssue({ code: "custom", message: "Interior exceeds exterior carton dimensions" });
    if (b.maxGrossGrams <= b.tareGrams)
      ctx.addIssue({ code: "custom", message: "Empty carton exceeds gross capacity" });
  });
export const tariffSchema = z
  .strictObject({
    id: stockroomId,
    currency: z.string().regex(/^[A-Z]{3}$/),
    weightStep: grams,
    cubicCmPerKg: grams,
    maximumSide: dimension,
    maximumLengthGirth: dimension.max(20_000_000),
    tiers: z
      .array(z.strictObject({ throughGrams: grams, price: money }))
      .min(1)
      .max(128),
  })
  .superRefine((t, ctx) => {
    if (t.tiers.some((v, i) => i > 0 && v.throughGrams <= t.tiers[i - 1].throughGrams))
      ctx.addIssue({ code: "custom", message: "Parcel weight thresholds must strictly increase" });
  });
export const shipment = z
  .strictObject({
    id: stockroomId,
    product: productSchema,
    copies: z.number().int().min(1).max(100_000),
    cartons: z.array(cartonSchema).min(1).max(128),
    tariff: tariffSchema,
    maxStates: z.number().int().min(1).max(50_000_000).default(10_000_000),
  })
  .superRefine((s, ctx) => {
    if (new Set(s.cartons.map((c) => c.id)).size !== s.cartons.length)
      ctx.addIssue({ code: "custom", message: "Duplicate carton type" });
  });
export type Product = z.output<typeof productSchema>;
export type Carton = z.output<typeof cartonSchema>;
export type Tariff = z.output<typeof tariffSchema>;
export type Size = z.output<typeof volume>;
