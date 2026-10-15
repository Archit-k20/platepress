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
  if (usableW <= 0 || usableH <= 0) throw new Error("Margins consume the parent stock");
  const fit = (available: number, size: number) =>
    Math.max(0, Math.floor((available + spec.gap) / (size + spec.gap)));
  const uprightCols = spec.orientations === "quarter" ? 0 : fit(usableW, w);
  const rotatedCols = spec.orientations === "upright" ? 0 : fit(usableW, h);
  const uprightLimit = uprightCols ? fit(usableH, h) : 0;
  const rotatedLimit = rotatedCols ? fit(usableH, w) : 0;
  if (Math.max(uprightCols * uprightLimit, rotatedCols * rotatedLimit) > 256) {
    throw new Error("Parent exceeds 256 trim slots");
  }

  // Enumerate the count of upright strips. For each, the remaining height
  // admits a known maximum of rotated strips. The shared gap is charged once.
  let best = { capacity: 0, upright: 0, rotated: 0, rotatedSlots: Infinity };
  for (let u = 0; u <= uprightLimit; u++) {
    const r = rotatedCols ? fit(usableH - u * (h + spec.gap), w) : 0;
    const capacity = u * uprightCols + r * rotatedCols;
    const rotatedSlots = r * rotatedCols;
    if (
      capacity > best.capacity ||
      (capacity === best.capacity && rotatedSlots < best.rotatedSlots)
    ) {
      best = { capacity, upright: u, rotated: r, rotatedSlots };
    }
  }
  if (!best.capacity) throw new Error("No imposed sheet fits the usable parent stock");
  if (best.capacity > 256) throw new Error("Parent exceeds 256 trim slots");
  const rows: GridRow[] = [];
  const usedHeight =
    best.upright * h + best.rotated * w + (best.upright + best.rotated - 1) * spec.gap;
  let y = spec.margins.bottom + (usableH - usedHeight) / 2;
  for (let i = 0; i < best.upright + best.rotated; i++) {
    const upright = i < best.upright;
    const height = upright ? h : w;
    const width = upright ? w : h;
    const cols = upright ? uprightCols : rotatedCols;
    const first = spec.margins.left + (usableW - (cols * width + (cols - 1) * spec.gap)) / 2;
    const xs = Array.from({ length: cols }, (_, j) => first + j * (width + spec.gap));
    rows.push({ y, height, width, rotation: upright ? 0 : 90, xs });
    y += height + spec.gap;
  }
  return rows;
}

export function planGang(plan: Plan, input: unknown): GangPlan {
  const spec = specSchema.parse(input);
  const forms =
    spec.selection === undefined
      ? plan.sheets.filter((s) => s.stock === spec.stock)
      : selectSheets(plan, spec.selection);
  if (!forms.length || forms.some((s) => s.stock !== spec.stock))
    throw new Error("Gang run must use one named stock");
  const total = forms.length * spec.copies;
  if (total > 100_000) throw new Error("Gang run exceeds 100000 printed sheet placements");
  const rows = grid(spec, forms[0].width, forms[0].height);
  const slots = rows.flatMap((row) =>
    row.xs.map((x) => ({
      x,
      y: row.y,
      width: row.width,
      height: row.height,
      rotation: row.rotation,
    }))
  );
  const parentCount = Math.ceil(total / slots.length);
  const parents: Parent[] = [];
  for (let p = 0; p < parentCount; p++) {
    const front: GangTile[] = [],
      back: GangTile[] = [];
    for (const [i, slot] of slots.entries()) {
      const index = spec.order === "cut-stack" ? i * parentCount + p : p * slots.length + i;
      if (index >= total) continue;
      const tile = {
        ...slot,
        slot: i + 1,
        sheet: forms[Math.floor(index / spec.copies)].id,
        copy: (index % spec.copies) + 1,
      };
      front.push(tile);
      const sideTurn = spec.flip === "side-turn";
      back.push({
        ...tile,
        x: sideTurn ? spec.width - tile.x - tile.width : tile.x,
        y: sideTurn ? tile.y : spec.height - tile.y - tile.height,
        rotation: ((sideTurn ? 360 : 540) - tile.rotation) % 360,
      });
    }
    parents.push({ number: p + 1, front, back });
  }
  return {
    fingerprint: plan.fingerprint,
    stock: spec.stock,
    width: spec.width,
    height: spec.height,
    capacity: slots.length,
    emptySlots: parentCount * slots.length - total,
    parents,
    strips: rows.map((r) => ({
      bottom: r.y,
      top: r.y + r.height,
      cuts: r.xs.map((x) => ({ left: x, right: x + r.width })),
    })),
  };
}
