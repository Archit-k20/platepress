import { z } from "zod";
import { length, positiveLength, type BookBlock } from "./structure.js";

const common = {
  bleed: length.default(3000),
  safe: length.default(4000),
  direction: z.enum(["left", "right"]).default("left"),
  spineChoice: z.enum(["nominal", "maximum"]).default("nominal"),
};
const paperback = z.strictObject({
  ...common,
  kind: z.literal("paperback"),
  hinge: length.default(0),
  flapFront: length.default(0),
  flapBack: length.default(0),
  frontShort: length.default(0),
  backShort: length.default(0),
});
const caseWrap = z.strictObject({
  ...common,
  kind: z.literal("case"),
  board: positiveLength,
  squareHead: length,
  squareFoot: length,
  squareFore: length,
  joint: length,
  overhang: length,
  turnIn: positiveLength,
  cornerKeep: length,
  spineBoard: length.default(0),
  spineExtra: length.default(0),
});
const jacket = z.strictObject({
  ...common,
  kind: z.literal("jacket"),
  frontFlap: positiveLength,
  backFlap: positiveLength,
  board: length,
  squareHead: length,
  squareFoot: length,
  squareFore: length,
  spineExtra: length.default(0),
  fitPerPanel: length.default(0),
  turnAllowance: length.default(0),
});
const band = z.strictObject({
  ...common,
  kind: z.literal("band"),
  height: positiveLength,
  overlap: positiveLength,
  faceAllowance: length.default(0),
  spineAllowance: length.default(0),
});
export const wrapSchema = z.discriminatedUnion("kind", [paperback, caseWrap, jacket, band]);
export type WrapSpec = z.output<typeof wrapSchema>;
export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}
export interface Guide {
  kind: "cut" | "fold" | "hinge" | "board" | "glue";
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}
export interface Panel {
  id: string;
  box: Rect;
  safe: Rect | null;
}
export interface CoverLayout {
  job: string;
  fingerprint: string;
  kind: WrapSpec["kind"];
  direction: "left" | "right";
  spine: number;
  sheet: Rect;
  trim: Rect;
  panels: Panel[];
  guides: Guide[];
  cutPath: { x: number; y: number }[];
  warnings: string[];
}
function inset(r: Rect, n: number): Rect | null {
  if (r.width <= n * 2 || r.height <= n * 2) return null;
  return { x: r.x + n, y: r.y + n, width: r.width - 2 * n, height: r.height - 2 * n };
}
interface Strip {
  id: string;
  width: number;
  visible: boolean;
}
const strip = (id: string, width: number, visible = true): Strip => ({ id, width, visible });
export function coverLayout(block: BookBlock, input: unknown): CoverLayout {
  const s = wrapSchema.parse(input);
  const width = block.trim.width,
    height = block.trim.height;
  let spine = block.spine[s.spineChoice],
    faceHeight = height,
    turn = 0,
    clip = 0;
  let strips: Strip[];
  const warnings: string[] = [];
  switch (s.kind) {
    case "paperback": {
      if (s.frontShort >= width || s.backShort >= width)
        throw new Error("Fore-edge reduction removes a cover panel");
      if (s.flapFront > width - s.frontShort || s.flapBack > width - s.backShort)
        throw new Error("Flap exceeds its facing panel");
      if (s.hinge >= Math.min(width - s.frontShort, width - s.backShort))
        throw new Error("Hinge lies outside cover");
      strips = [
        strip("back-flap", s.flapBack),
        strip("back", width - s.backShort),
        strip("spine", spine),
        strip("front", width - s.frontShort),
        strip("front-flap", s.flapFront),
      ];
      break;
    }
    case "case": {
      const face = width + s.squareFore - s.overhang;
      if (face <= 0) throw new Error("Board setback removes board width");
      if (s.turnIn <= s.board) throw new Error("Turn-in must reach past board thickness");
      if (s.cornerKeep < s.board || s.cornerKeep > s.turnIn)
        throw new Error("Corner allowance must cover board thickness and fit turn-in");
      spine += s.spineExtra;
      if (s.spineBoard > spine) throw new Error("Spine board wider than spine strip");
      faceHeight += s.squareHead + s.squareFoot;
      turn = s.turnIn;
      clip = turn - s.cornerKeep;
      strips = [
        strip("back", face),
        strip("back-joint", s.joint, false),
        strip("spine", spine),
        strip("front-joint", s.joint, false),
        strip("front", face),
      ];
      break;
    }
    case "jacket": {
      const face = width + s.squareFore + s.fitPerPanel + s.board;
      spine += s.spineExtra + 2 * s.board;
      if (Math.max(s.frontFlap, s.backFlap) > face)
        throw new Error("Jacket flap exceeds board face");
      faceHeight += s.squareHead + s.squareFoot;
