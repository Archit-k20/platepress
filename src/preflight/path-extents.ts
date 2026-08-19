import { enclosure, transform, union, type Bounds, type Matrix, type Point } from "./geometry.js";
function bezier(a: number, b: number, c: number, d: number, t: number) {
  const u = 1 - t;
  // De Casteljau interpolation is stable near an endpoint.
  const ab = u * a + t * b,
    bc = u * b + t * c,
    cd = u * c + t * d;
  return u * (u * ab + t * bc) + t * (u * bc + t * cd);
}
function extrema(a: number, b: number, c: number, d: number) {
  const ab = b - a,
    bc = c - b,
    cd = d - c;
  const p = ab - 2 * bc + cd,
    q = 2 * (bc - ab),
    r = ab;
  const scale = Math.max(Math.abs(p), Math.abs(q), Math.abs(r));
  if (!scale) return [];
  if (Math.abs(p) < scale * 1e-14) {
    if (Math.abs(q) < scale * 1e-14) return [];
    const t = -r / q;
    return t > 0 && t < 1 ? [t] : [];
  }
  const disc = q * q - 4 * p * r;
  if (disc < 0) return [];
  const root = Math.sqrt(disc);
  const numerator = -0.5 * (q + (q < 0 ? -root : root));
  const values = numerator === 0 ? [-q / (2 * p)] : [numerator / p, r / numerator];
  return [...new Set(values.filter((t) => t > 0 && t < 1))];
}
export function cubicExtent(start: Point, one: Point, two: Point, end: Point) {
  const t = new Set([
    ...extrema(start[0], one[0], two[0], end[0]),
    ...extrema(start[1], one[1], two[1], end[1]),
  ]);
  const points: Point[] = [start, end];
  for (const x of t)
    points.push([
      bezier(start[0], one[0], two[0], end[0], x),
      bezier(start[1], one[1], two[1], end[1], x),
    ]);
  return enclosure(points);
}
export class PathExtents {
  private cursor: Point | null = null;
  private start: Point | null = null;
  bounds: Bounds | null = null;
  move(p: Point) {
    this.cursor = p;
    this.start = p;
  }
  line(p: Point) {
    if (!this.cursor) throw new Error("Line segment without a current point");
    this.bounds = union(this.bounds, enclosure([this.cursor, p]));
    this.cursor = p;
  }
  curve(one: Point | null, two: Point | null, end: Point) {
    if (!this.cursor) throw new Error("Curve segment without a current point");
    this.bounds = union(this.bounds, cubicExtent(this.cursor, one ?? this.cursor, two ?? end, end));
    this.cursor = end;
  }
  close() {
    if (this.start && this.cursor) this.line(this.start);
  }
  rectangle(matrix: Matrix, x: number, y: number, width: number, height: number) {
    this.move(transform(matrix, x, y));
    this.line(transform(matrix, x + width, y));
    this.line(transform(matrix, x + width, y + height));
    this.line(transform(matrix, x, y + height));
    this.close();
  }
}
