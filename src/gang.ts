import { z } from "zod";
import type { Plan } from "./types.js";
import { selectSheets } from "./reprint.js";

const distance = z.number().int().min(0).max(5_000_000);
const specSchema = z.strictObject({
  stock: z.string(),
  width: distance.min(1),
  height: distance.min(1),
  margins: z.strictObject({ left: distance, right: distance, top: distance, bottom: distance }),
  gap: distance,
  orientations: z.enum(["upright", "quarter", "mixed"]).default("mixed"),
  flip: z.enum(["side-turn", "end-turn"]),
  order: z.enum(["across", "cut-stack"]),
  copies: z.number().int().min(1).max(100_000),
  selection: z.unknown().optional(),
});
type Spec = z.infer<typeof specSchema>;
interface GridRow {
  y: number;
  height: number;
  width: number;
  rotation: 0 | 90;
  xs: number[];
}
interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}
export interface GangTile extends Box {
  slot: number;
  sheet: string;
  copy: number;
  rotation: number;
}
interface Parent {
  number: number;
  front: GangTile[];
  back: GangTile[];
}
export interface GangPlan {
  fingerprint: string;
  stock: string;
  width: number;
  height: number;
  capacity: number;
  emptySlots: number;
  parents: Parent[];
  // The first cut splits rows horizontally. These are front-face coordinates.
  strips: { bottom: number; top: number; cuts: { left: number; right: number }[] }[];
}

function grid(spec: Spec, w: number, h: number): GridRow[] {
  const usableW = spec.width - spec.margins.left - spec.margins.right;
  const usableH = spec.height - spec.margins.top - spec.margins.bottom;
