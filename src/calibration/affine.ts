export interface Point {
  x: number;
  y: number;
}
export interface Affine {
  a: number;
  b: number;
  c: number;
  d: number;
  tx: number;
  ty: number;
}
export interface Correspondence {
  id: string;
  expected: Point;
  observed: Point;
  weight: number;
}
export type FitMode = "translation" | "similarity" | "affine";
export const identity: Affine = Object.freeze({ a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0 });
export function project(m: Affine, p: Point): Point {
  return { x: m.a * p.x + m.c * p.y + m.tx, y: m.b * p.x + m.d * p.y + m.ty };
}
export function inverse(m: Affine): Affine {
  const det = m.a * m.d - m.b * m.c;
  const scale = Math.max(Math.abs(m.a), Math.abs(m.b), Math.abs(m.c), Math.abs(m.d));
  if (!Number.isFinite(det) || Math.abs(det) <= 1e-12 * scale * scale)
    throw new Error("Singular calibration transform");
  return {
    a: m.d / det,
    b: -m.b / det,
    c: -m.c / det,
    d: m.a / det,
    tx: (m.c * m.ty - m.d * m.tx) / det,
    ty: (m.b * m.tx - m.a * m.ty) / det,
  };
}
export function compose(after: Affine, before: Affine): Affine {
  const t = project(after, { x: before.tx, y: before.ty });
  return {
    a: after.a * before.a + after.c * before.b,
    b: after.b * before.a + after.d * before.b,
    c: after.a * before.c + after.c * before.d,
    d: after.b * before.c + after.d * before.d,
    tx: t.x,
    ty: t.y,
  };
}
export function describe(m: Affine) {
  const scaleX = Math.hypot(m.a, m.b),
    scaleY = Math.hypot(m.c, m.d);
  const det = m.a * m.d - m.b * m.c;
  return {
    determinant: det,
    mirrored: det < 0,
    scaleX,
    scaleY,
    scaleErrorXPpm: (scaleX - 1) * 1e6,
    scaleErrorYPpm: (scaleY - 1) * 1e6,
    rotationDegrees: (Math.atan2(m.b, m.a) * 180) / Math.PI,
    axisAngleDegrees: (Math.atan2(det, m.a * m.c + m.b * m.d) * 180) / Math.PI,
    offset: { x: m.tx, y: m.ty },
  };
}
export function fitAffine(pairs: Correspondence[], mode: FitMode): Affine {
  const need = mode === "translation" ? 1 : mode === "similarity" ? 2 : 3;
  if (pairs.length < need)
    throw new Error(mode + " calibration requires at least " + need + " marks");
  let w = 0,
    x = 0,
    y = 0,
    u = 0,
    v = 0;
  for (const p of pairs) {
    if (
      !(p.weight > 0) ||
      ![p.expected.x, p.expected.y, p.observed.x, p.observed.y, p.weight].every(Number.isFinite)
    )
      throw new Error("Invalid weighted correspondence");
    w += p.weight;
    x += p.expected.x * p.weight;
    y += p.expected.y * p.weight;
    u += p.observed.x * p.weight;
    v += p.observed.y * p.weight;
  }
  x /= w;
  y /= w;
  u /= w;
  v /= w;
  if (mode === "translation") return { ...identity, tx: u - x, ty: v - y };
  let xx = 0,
    xy = 0,
    yy = 0,
    xu = 0,
    yu = 0,
    xv = 0,
    yv = 0;
  for (const p of pairs) {
    const dx = p.expected.x - x,
      dy = p.expected.y - y,
      du = p.observed.x - u,
      dv = p.observed.y - v;
    xx += p.weight * dx * dx;
    xy += p.weight * dx * dy;
    yy += p.weight * dy * dy;
    xu += p.weight * dx * du;
    yu += p.weight * dy * du;
    xv += p.weight * dx * dv;
    yv += p.weight * dy * dv;
  }
  let a: number, b: number, c: number, d: number;
  if (mode === "similarity") {
    const norm = xx + yy;
    if (norm <= 1e-10) throw new Error("Coincident calibration marks");
    a = (xu + yv) / norm;
    b = (xv - yu) / norm;
    c = -b;
    d = a;
  } else {
    const det = xx * yy - xy * xy;
    if (det <= 1e-12 * (xx + yy) ** 2)
      throw new Error("Collinear or poorly distributed calibration marks");
    a = (xu * yy - yu * xy) / det;
    c = (yu * xx - xu * xy) / det;
    b = (xv * yy - yv * xy) / det;
    d = (yv * xx - xv * xy) / det;
  }
  return { a, b, c, d, tx: u - a * x - c * y, ty: v - b * x - d * y };
}
export function residual(m: Affine, p: Correspondence) {
  const at = project(m, p.expected),
    dx = p.observed.x - at.x,
    dy = p.observed.y - at.y;
  return { id: p.id, dx, dy, distance: Math.hypot(dx, dy) };
}
export function median(numbers: number[]) {
  if (!numbers.length) throw new Error("Median of an empty sample");
  const ordered = [...numbers].sort((a, b) => a - b);
  const i = Math.floor(ordered.length / 2);
  return ordered.length % 2 ? ordered[i] : (ordered[i] + ordered[i - 1]) / 2;
}
export function stats(values: number[]) {
  if (!values.length) return { n: 0, rms: 0, mean: 0, max: 0, p95: 0 };
  const ordered = [...values].sort((a, b) => a - b);
  return {
    n: values.length,
    rms: Math.sqrt(values.reduce((n, x) => n + x * x, 0) / values.length),
    mean: values.reduce((n, x) => n + x, 0) / values.length,
    max: ordered.at(-1)!,
    p95: ordered[Math.ceil(0.95 * ordered.length) - 1],
  };
}
