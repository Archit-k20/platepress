import { z } from "zod";
import { PDFDocument, rgb } from "pdf-lib";
import { pt } from "../geometry.js";
import { renderJob, type LoadSource } from "../pdf.js";
import { planJob } from "../plan.js";
import type { Plan } from "../types.js";
import { length, positiveLength } from "./structure.js";
import type { Rect } from "./wrap.js";

const codecBits = 22,
  leader = "111001",
  trailer = "0010";
const tagLength = leader.length + codecBits + trailer.length;
function encodeWord(number: number) {
  if (!Number.isInteger(number) || number < 1 || number > 65535)
    throw new Error("Signature outside encoded range");
  const bits = Array<number>(codecBits).fill(0);
  let d = 0;
  for (let pos = 1; pos <= 21; pos++) {
    if ((pos & (pos - 1)) !== 0) bits[pos - 1] = (number >> d++) & 1;
  }
  for (let mask = 1; mask <= 16; mask *= 2) {
    let check = 0;
    for (let pos = 1; pos <= 21; pos++) if (pos & mask) check ^= bits[pos - 1];
    bits[mask - 1] = check;
  }
  bits[21] = bits.reduce((a, b) => a ^ b, 0);
  return bits.join("");
}
export function signatureTag(n: number) {
  return leader + encodeWord(n) + trailer;
}
export type ReadTag =
  | {
      ok: true;
      signature: number;
      orientation: "forward" | "reversed";
      correctedCell: number | null;
    }
  | { ok: false; reason: "length" | "guard" | "uncorrectable" | "zero" };
export function readSignatureTag(input: string): ReadTag {
  if (typeof input !== "string" || input.length !== tagLength || /[^01]/.test(input))
    return { ok: false, reason: "length" };
  let s = input,
    orientation: "forward" | "reversed" = "forward";
  const guard = (a: string) => a.startsWith(leader) && a.endsWith(trailer);
  if (!guard(s)) {
    s = [...s].reverse().join("");
    orientation = "reversed";
  }
  if (!guard(s)) return { ok: false, reason: "guard" };
  const bits = [...s.slice(leader.length, -trailer.length)].map(Number);
  let syndrome = 0;
  for (let pos = 1; pos <= 21; pos++) if (bits[pos - 1]) syndrome ^= pos;
  const odd = bits.reduce((a, b) => a ^ b, 0);
  if ((syndrome && !odd) || syndrome > 21) return { ok: false, reason: "uncorrectable" };
  let correctedCell: number | null = null;
  if (odd) {
    const pos = syndrome || 22;
    bits[pos - 1] ^= 1;
    const idx = leader.length + pos - 1;
    correctedCell = orientation === "forward" ? idx : tagLength - 1 - idx;
  }
  let number = 0,
    d = 0;
  for (let pos = 1; pos <= 21; pos++) if (pos & (pos - 1)) number |= bits[pos - 1] << d++;
  if (!number) return { ok: false, reason: "zero" };
  return { ok: true, signature: number, orientation, correctedCell };
}
const marking = z.strictObject({
  width: positiveLength,
  cell: positiveLength,
  foot: length,
  head: length,
  stepHeight: positiveLength,
  stepGap: length,
  guardGap: length,
  steps: z.number().int().min(1).max(512),
});
export interface MarkedFold {
  signature: number;
  sheet: string;
  frontPage: number;
  foldX: number;
  track: number;
  tag: string;
  bars: Rect[];
  step: Rect;
}
export function collatingMarks(plan: Plan, input: unknown) {
  const c = marking.parse(input);
  const required =
    c.foot +
    c.cell * tagLength +
    c.guardGap +
    c.steps * c.stepHeight +
    (c.steps - 1) * c.stepGap +
    c.head;
  if (required > plan.trim.height || c.width > 2 * plan.trim.width)
    throw new Error("Collating tracks do not fit the folded trim");
  const marks: MarkedFold[] = [];
  for (const [index, sheet] of plan.sheets.entries()) {
    if (sheet.depth !== 0) continue;
    const foldX = sheet.width / 2,
      x = foldX - c.width / 2,
      y = (sheet.height - plan.trim.height) / 2 + c.foot;
    const track = (sheet.signature - 1) % c.steps;
    const step = {
      x,
      y: y + c.cell * tagLength + c.guardGap + track * (c.stepHeight + c.stepGap),
      width: c.width,
      height: c.stepHeight,
    };
    const tag = signatureTag(sheet.signature);
    const bars: Rect[] = [];
    for (let n = 0; n < tag.length;) {
      if (tag[n] === "0") {
        n++;
        continue;
      }
      let end = n + 1;
      while (tag[end] === "1") end++;
      bars.push({ x, y: y + n * c.cell, width: c.width, height: (end - n) * c.cell });
      n = end;
    }
    marks.push({
      signature: sheet.signature,
      sheet: sheet.id,
      frontPage: 2 * index + 1,
      foldX,
      track,
      tag,
      bars,
      step,
    });
  }
  return { fingerprint: plan.fingerprint, job: plan.jobId, cellCount: tagLength, marks };
}
export async function renderMarkedSignatures(job: unknown, input: unknown, load: LoadSource) {
  const marks = collatingMarks(planJob(job), input);
  const doc = await PDFDocument.load(await renderJob(job, load), { updateMetadata: false });
  for (const fold of marks.marks) {
    const page = doc.getPage(fold.frontPage - 1);
    for (const r of [...fold.bars, fold.step])
      page.drawRectangle({
        x: pt(r.x),
        y: pt(r.y),
        width: pt(r.width),
        height: pt(r.height),
        color: rgb(0, 0, 0),
      });
  }
  return doc.save({ addDefaultPage: false });
}
