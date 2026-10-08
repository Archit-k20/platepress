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
      strips = [
        strip("back-flap", s.backFlap),
        strip("back-turn", s.turnAllowance, false),
        strip("back", face),
        strip("spine", spine),
        strip("front", face),
        strip("front-turn", s.turnAllowance, false),
        strip("front-flap", s.frontFlap),
      ];
      break;
    }
    case "band": {
      if (s.height > height) throw new Error("Band exceeds book height");
      if (s.overlap > width) throw new Error("Glue overlap exceeds book face");
      faceHeight = s.height;
      spine += s.spineAllowance;
      strips = [
        strip("glue-tab", s.overlap, false),
        strip("back", width + s.faceAllowance),
        strip("spine", spine),
        strip("front", width + s.faceAllowance),
        strip("fore-edge", spine),
      ];
      break;
    }
  }
  strips = strips.filter((r) => r.width > 0);
  if (s.direction === "right") strips.reverse();
  const trim = {
    x: s.bleed,
    y: s.bleed,
    width: strips.reduce((n, r) => n + r.width, 2 * turn),
    height: faceHeight + 2 * turn,
  };
  const sheet = { x: 0, y: 0, width: trim.width + 2 * s.bleed, height: trim.height + 2 * s.bleed };
  let x = trim.x + turn;
  const y = trim.y + turn,
    panels: Panel[] = [],
    guides: Guide[] = [];
  const vertical = (kind: Guide["kind"], v: number) =>
    guides.push({ kind, x1: v, y1: y, x2: v, y2: y + faceHeight });
  const horizontal = (kind: Guide["kind"], a: number, b: number, v: number) =>
    guides.push({ kind, x1: a, y1: v, x2: b, y2: v });
  for (const [i, r] of strips.entries()) {
    const box = { x, y, width: r.width, height: faceHeight };
    const safe = r.visible ? inset(box, s.safe) : null;
    if (r.visible && !safe) warnings.push("No safe artwork area for " + r.id);
    panels.push({ id: r.id, box, safe });
    if (s.kind === "case") {
      if (r.id === "front" || r.id === "back") {
        vertical("board", x);
        vertical("board", x + r.width);
        horizontal("board", x, x + r.width, y);
        horizontal("board", x, x + r.width, y + faceHeight);
      } else if (r.id === "spine" && s.spineBoard) {
        const left = x + (r.width - s.spineBoard) / 2;
        vertical("board", left);
        vertical("board", left + s.spineBoard);
        horizontal("board", left, left + s.spineBoard, y);
        horizontal("board", left, left + s.spineBoard, y + faceHeight);
      }
    } else if (i > 0) {
      const borderingTab = r.id === "glue-tab" || strips[i - 1].id === "glue-tab";
      vertical(borderingTab ? "glue" : "fold", x);
    }
    x += r.width;
  }
  const spinePanel = panels.find((p) => p.id === "spine")!;
  if (s.kind === "paperback" && s.hinge) {
    vertical("hinge", spinePanel.box.x - s.hinge);
    vertical("hinge", spinePanel.box.x + spine + s.hinge);
    for (const p of panels.filter((p) => p.id === "front" || p.id === "back")) {
      const b = { ...p.box, width: p.box.width - s.hinge };
      if (b.x > spinePanel.box.x) b.x += s.hinge;
      p.safe = inset(b, s.safe);
      if (!p.safe && !warnings.includes("No safe artwork area for " + p.id))
        warnings.push("No safe artwork area for " + p.id);
    }
  }
  const l = trim.x,
    r = l + trim.width,
    b = trim.y,
    t = b + trim.height;
  const corners = clip
    ? [
        [l + clip, b],
        [r - clip, b],
        [r, b + clip],
        [r, t - clip],
        [r - clip, t],
        [l + clip, t],
        [l, t - clip],
        [l, b + clip],
      ]
    : [
        [l, b],
        [r, b],
        [r, t],
        [l, t],
      ];
  const cutPath = corners.map(([x, y]) => ({ x, y }));
  for (let i = 0; i < cutPath.length; i++) {
    const p = cutPath[i],
      q = cutPath[(i + 1) % cutPath.length];
    guides.push({ kind: "cut", x1: p.x, y1: p.y, x2: q.x, y2: q.y });
  }
  return {
    job: block.job,
    fingerprint: block.fingerprint,
    kind: s.kind,
    direction: s.direction,
    spine,
    sheet,
    trim,
    panels,
    guides,
    cutPath,
    warnings,
  };
}
