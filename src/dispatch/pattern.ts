import { cartonSchema, productSchema, type Carton, type Product } from "./model.js";

export interface RowBlock {
  across: number;
  rows: number;
  turned: boolean;
  offset: number;
}
export interface LayerPattern {
  acrossAxis: "width" | "depth";
  columns: number;
  blocks: RowBlock[];
  width: number;
  depth: number;
  gap: number;
}
export function flatPattern(
  width: number,
  depth: number,
  w: number,
  h: number,
  rotate: boolean,
  gap: number
): LayerPattern {
  if (![width, depth, w, h, gap].every(Number.isSafeInteger) || w <= 0 || h <= 0 || gap < 0)
    throw new Error("Invalid layer dimensions");
  const empty: LayerPattern = { acrossAxis: "width", columns: 0, blocks: [], width, depth, gap };
  if (width <= 0 || depth <= 0) return empty;
  let best = empty;
  const capacity = (space: number, unit: number) => Math.floor((space + gap) / (unit + gap));
  for (const axis of ["width", "depth"] as const) {
    const span = axis === "width" ? width : depth,
      rise = axis === "width" ? depth : width;
    const a = axis === "width" ? w : h,
      b = axis === "width" ? h : w;
    const straightAcross = capacity(span, a),
      turnedAcross = rotate ? capacity(span, b) : 0;
    const limit = straightAcross ? capacity(rise, b) : 0;
    // For a fixed number of straight rows, filling the remaining depth with
    // perpendicular rows maximizes the count in this two-orientation row model.
    for (let n = turnedAcross ? 0 : limit; n <= limit; n++) {
      const rest = rise + gap - n * (b + gap);
      const m = turnedAcross ? Math.floor(rest / (a + gap)) : 0;
      const columns = n * straightAcross + m * turnedAcross;
      const blockCount = Number(n > 0) + Number(m > 0);
      if (columns < best.columns || (columns === best.columns && blockCount >= best.blocks.length))
        continue;
      const blocks: RowBlock[] = [];
      if (n) blocks.push({ across: straightAcross, rows: n, turned: false, offset: 0 });
      if (m) blocks.push({ across: turnedAcross, rows: m, turned: true, offset: n * (b + gap) });
      best = { acrossAxis: axis, columns, blocks, width, depth, gap };
    }
  }
  return best;
}
export function stackCell(pattern: LayerPattern, w: number, h: number, index: number) {
  if (!Number.isSafeInteger(index) || index < 0 || index >= pattern.columns)
    throw new Error("Cell index outside layer");
  let remaining = index;
  for (const b of pattern.blocks) {
    const cells = b.rows * b.across;
    if (remaining >= cells) {
      remaining -= cells;
      continue;
    }
    const width = b.turned ? h : w,
      depth = b.turned ? w : h,
      along = pattern.acrossAxis === "width";
    const u = (remaining % b.across) * ((along ? width : depth) + pattern.gap);
    const v = b.offset + Math.floor(remaining / b.across) * ((along ? depth : width) + pattern.gap);
    return { x: along ? u : v, y: along ? v : u, width, depth, turned: b.turned };
  }
  throw new Error("Incomplete layer pattern");
}
export interface CartonFit {
  carton: string;
  columns: number;
  perColumn: number;
  physical: number;
  byWeight: number;
  capacity: number;
  pattern: LayerPattern;
  offset: { x: number; y: number; z: number };
}
export function fitCarton(p: Product, c: Carton): CartonFit {
  const width = c.inside.width - 2 * c.sidePad,
    depth = c.inside.depth - 2 * c.endPad;
  const height = c.inside.height - c.headPad - c.footPad;
  const pattern = flatPattern(width, depth, p.width, p.depth, p.rotate, c.gap);
  const perColumn = Math.max(
    0,
    Math.min(p.maxStack, Math.floor((height + c.stackSeparator) / (p.height + c.stackSeparator)))
  );
  const byWeight = Math.floor((c.maxGrossGrams - c.tareGrams) / p.grams);
  const physical = pattern.columns * perColumn;
  return {
    carton: c.id,
    columns: pattern.columns,
    perColumn,
    physical,
    byWeight,
    capacity: Math.min(byWeight, physical),
    pattern,
    offset: { x: c.sidePad, y: c.endPad, z: c.footPad },
  };
}
export function packingDiagram(product: unknown, carton: unknown, copies: number) {
  const p = productSchema.parse(product),
    c = cartonSchema.parse(carton),
    fit = fitCarton(p, c);
  if (!Number.isSafeInteger(copies) || copies < 1 || copies > fit.capacity)
    throw new Error("Requested copies exceed carton fit");
  // Spread the weight over as many columns as copies permit. A compact row-run
  // description handles runs far larger than a delivery note could enumerate.
  const full = Math.floor(copies / fit.columns),
    extra = copies % fit.columns;
  const runs: { first: number; count: number; copiesPerStack: number; height: number }[] = [];
  for (const [first, count, layers] of [
    [0, extra, full + 1],
    [extra, fit.columns - extra, full],
  ]) {
    if (count && layers)
      runs.push({
        first,
        count,
        copiesPerStack: layers,
        height: layers * p.height + (layers - 1) * c.stackSeparator,
      });
  }
  return {
    product: p.id,
    carton: c.id,
    copies,
    grossGrams: c.tareGrams + copies * p.grams,
    fit,
    runs,
  };
}
