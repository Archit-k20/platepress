import { z } from "zod";
import { createHash } from "node:crypto";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { pt } from "../geometry.js";
import type { Point } from "./affine.js";

const size = z.number().int().min(1).max(5_000_000);
export const targetSchema = z.strictObject({
  version: z.literal(1),
  id: z.string().min(1).max(128),
  width: size,
  height: size,
  margin: size,
  rows: z.number().int().min(2).max(32),
  columns: z.number().int().min(2).max(32),
  radius: size,
  duplex: z.boolean().default(false),
});
export interface Mark extends Point {
  id: string;
  row: number;
  column: number;
}
export function registrationTarget(input: unknown) {
  const spec = targetSchema.parse(input);
  if (spec.margin < spec.radius || spec.width <= 2 * spec.margin || spec.height <= 2 * spec.margin)
    throw new Error("Invalid registration target margins");
  const dx = (spec.width - 2 * spec.margin) / (spec.columns - 1),
    dy = (spec.height - 2 * spec.margin) / (spec.rows - 1);
  if (Math.min(dx, dy) < 6 * spec.radius)
    throw new Error("Registration marks are too close for independent measurement");
  const marks: Mark[] = [];
  for (let row = 0; row < spec.rows; row++)
    for (let col = 0; col < spec.columns; col++) {
