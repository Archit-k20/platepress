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
      marks.push({
        id: "R" + (row + 1) + "C" + (col + 1),
        row: row + 1,
        column: col + 1,
        x: spec.margin + col * dx,
        y: spec.margin + row * dy,
      });
    }
  const fingerprint = createHash("sha256").update(JSON.stringify(spec)).digest("hex");
  return { ...spec, marks, fingerprint };
}
export type RegistrationTarget = ReturnType<typeof registrationTarget>;

export async function renderRegistrationTarget(input: unknown) {
  const t = registrationTarget(input);
  const doc = await PDFDocument.create({ updateMetadata: false });
  doc.setTitle("Platepress registration target");
  doc.setProducer("Platepress");
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (const face of t.duplex ? ["front", "back"] : ["front"]) {
    const page = doc.addPage([pt(t.width), pt(t.height)]);
    const fontSize = Math.min(8, pt(t.radius) * 1.1);
    for (const mark of t.marks) {
      page.drawCircle({ x: pt(mark.x), y: pt(mark.y), size: pt(t.radius), color: rgb(0, 0, 0) });
      page.drawText(mark.id, {
        x: pt(mark.x + 1.8 * t.radius),
        y: pt(mark.y) - fontSize / 2,
        size: fontSize,
        font,
      });
    }
    const label = face.toUpperCase() + "  " + t.fingerprint.slice(0, 12) + "  +X right  +Y up";
    const labelSize = Math.min(
      10,
      pt(t.margin) / 3,
      (pt(t.width) * 0.7) / font.widthOfTextAtSize(label, 1)
    );
    page.drawText(label, {
      x: pt(t.width) / 2 - font.widthOfTextAtSize(label, labelSize) / 2,
      y: pt(t.margin) / 3,
      size: labelSize,
      font,
    });
  }
  return doc.save({ addDefaultPage: false });
}
