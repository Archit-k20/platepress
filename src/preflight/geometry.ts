/** Coordinates and matrices are in PDF user units; reported page geometry uses points. */
export type Matrix = readonly [number, number, number, number, number, number];
export type Point = readonly [number, number];

export interface Bounds {
  left: number;
  bottom: number;
  right: number;
  top: number;
}

export const identity: Matrix = [1, 0, 0, 1, 0, 0];

export function concat(parent: Matrix, local: Matrix): Matrix {
  const [a, b, c, d, x, y] = parent;
  const [e, f, g, h, u, v] = local;
  return [
    a * e + c * f,
    b * e + d * f,
    a * g + c * h,
    b * g + d * h,
    a * u + c * v + x,
    b * u + d * v + y,
  ];
}

export function transform(matrix: Matrix, x: number, y: number): Point {
  return [matrix[0] * x + matrix[2] * y + matrix[4], matrix[1] * x + matrix[3] * y + matrix[5]];
}

export function enclosure(points: readonly Point[]): Bounds | null {
  if (!points.length) return null;
  let left = Infinity,
    bottom = Infinity,
    right = -Infinity,
    top = -Infinity;
  for (const [x, y] of points) {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
    left = Math.min(left, x);
    right = Math.max(right, x);
    bottom = Math.min(bottom, y);
    top = Math.max(top, y);
  }
  return { left, right, bottom, top };
}

export function transformedBox(matrix: Matrix, b: Bounds): Bounds | null {
  return enclosure([
    transform(matrix, b.left, b.bottom),
    transform(matrix, b.left, b.top),
    transform(matrix, b.right, b.bottom),
    transform(matrix, b.right, b.top),
  ]);
}

export function intersection(a: Bounds, b: Bounds): Bounds | null {
  const left = Math.max(a.left, b.left);
  const right = Math.min(a.right, b.right);
  const bottom = Math.max(a.bottom, b.bottom);
  const top = Math.min(a.top, b.top);
  return left < right && bottom < top ? { left, right, bottom, top } : null;
}

export function contains(outer: Bounds, inner: Bounds, tolerance = 0): boolean {
  return (
    outer.left <= inner.left + tolerance &&
    outer.right >= inner.right - tolerance &&
    outer.bottom <= inner.bottom + tolerance &&
    outer.top >= inner.top - tolerance
  );
}

export function union(a: Bounds | null, b: Bounds | null): Bounds | null {
  if (!a) return b;
  if (!b) return a;
  return {
    left: Math.min(a.left, b.left),
    bottom: Math.min(a.bottom, b.bottom),
    right: Math.max(a.right, b.right),
    top: Math.max(a.top, b.top),
  };
}

export function rotatedSize(box: Bounds, degrees: number) {
  const width = box.right - box.left;
  const height = box.top - box.bottom;
  return Math.abs(degrees % 180) === 90 ? { width: height, height: width } : { width, height };
}

/** Density along the two sample axes, including nested form scale and shear. */
export function imageDensity(matrix: Matrix, width: number, height: number) {
  const across = Math.hypot(matrix[0], matrix[1]);
  const up = Math.hypot(matrix[2], matrix[3]);
  const valid =
    Number.isFinite(across) &&
    Number.isFinite(up) &&
    across > 0 &&
    up > 0 &&
    Math.abs(matrix[0] * matrix[3] - matrix[1] * matrix[2]) > 0;
  if (!valid || width <= 0 || height <= 0) return null;
  return { x: (width * 72) / across, y: (height * 72) / up };
}

export function finiteMatrix(value: readonly number[] | undefined): value is Matrix {
  return value?.length === 6 && value.every(Number.isFinite);
}
