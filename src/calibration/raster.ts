import { z } from "zod";
import { registrationTarget } from "./target.js";

export interface GrayImage {
  width: number;
  height: number;
  pixels: Uint8Array;
}
const white = (n: number) => n === 32 || n === 9 || n === 10 || n === 13 || n === 11 || n === 12;
export function parsePgm(bytes: Uint8Array): GrayImage {
  let at = 0;
  function skip() {
    while (at < bytes.length) {
      if (white(bytes[at])) {
        at++;
        continue;
      }
      if (bytes[at] === 35) {
        while (at < bytes.length && bytes[at] !== 10 && bytes[at] !== 13) at++;
        continue;
      }
      break;
    }
  }
  function token() {
    skip();
    const start = at;
    while (at < bytes.length && !white(bytes[at]) && bytes[at] !== 35) at++;
    if (start === at || at - start > 24) throw new Error("Missing or invalid PGM header token");
    return String.fromCharCode(...bytes.subarray(start, at));
  }
  function integer() {
    const t = token();
    if (!/^\d+$/.test(t)) throw new Error("Invalid PGM number " + t);
    return Number(t);
  }
  const format = token();
  if (format !== "P2" && format !== "P5") throw new Error("Expected grayscale P2 or P5 PGM");
  const width = integer(),
    height = integer(),
    max = integer();
  if (width < 1 || height < 1 || width * height > 80_000_000 || max < 1 || max > 65535)
    throw new Error("Unsupported PGM dimensions or depth");
  const total = width * height;
  if (format === "P5") {
    if (!white(bytes[at])) throw new Error("Missing PGM header separator");
    if (bytes[at++] === 13 && bytes[at] === 10) at++;
    const stride = max < 256 ? 1 : 2;
    if (bytes.length - at !== total * stride) throw new Error("PGM pixel payload length mismatch");
    if (max === 255) return { width, height, pixels: bytes.subarray(at) };
    const pixels = new Uint8Array(total);
    for (let i = 0; i < total; i++) {
      const value = stride === 1 ? bytes[at++] : bytes[at++] * 256 + bytes[at++];
      if (value > max) throw new Error("PGM pixel exceeds declared depth");
      pixels[i] = Math.round((value * 255) / max);
    }
    return { width, height, pixels };
  }
  const pixels = new Uint8Array(total);
  for (let i = 0; i < total; i++) {
    const value = integer();
    if (value > max) throw new Error("PGM pixel exceeds declared depth");
    pixels[i] = Math.round((value * 255) / max);
  }
  skip();
  if (at !== bytes.length) throw new Error("Unexpected trailing PGM values");
  return { width, height, pixels };
}

export function otsuThreshold(image: GrayImage) {
  const counts = new Float64Array(256);
  for (const value of image.pixels) counts[value]++;
  let total = 0;
  for (let k = 0; k < 256; k++) total += k * counts[k];
  let leftSum = 0,
    leftCount = 0,
    best = -1,
    threshold = 0;
  for (let k = 0; k < 255; k++) {
    leftCount += counts[k];
    leftSum += k * counts[k];
    const rightCount = image.pixels.length - leftCount;
    if (!leftCount || !rightCount) continue;
    const delta = leftSum / leftCount - (total - leftSum) / rightCount;
    const variance = leftCount * rightCount * delta * delta;
    if (variance > best) {
      best = variance;
      threshold = k;
    }
  }
  if (best <= 0) throw new Error("Scan has no usable contrast");
  return threshold;
}
interface Component {
  x: number;
  y: number;
  area: number;
  w: number;
  h: number;
}
function blobs(
  image: GrayImage,
  box: { left: number; top: number; right: number; bottom: number },
  threshold: number
): Component[] {
  const w = box.right - box.left + 1,
    h = box.bottom - box.top + 1;
  if (w <= 0 || h <= 0) return [];
  if (w * h > 2_000_000) throw new Error("Fiducial search region is too large");
  const mask = new Uint8Array(w * h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      mask[y * w + x] =
        image.pixels[(box.top + y) * image.width + box.left + x] <= threshold ? 1 : 0;
  const queue = new Int32Array(w * h),
    out: Component[] = [];
  for (let i = 0; i < mask.length; i++) {
    if (!mask[i]) continue;
    mask[i] = 0;
    queue[0] = i;
    let tail = 1,
      sx = 0,
      sy = 0,
      minX = w,
      minY = h,
      maxX = -1,
      maxY = -1;
    for (let head = 0; head < tail; head++) {
      const p = queue[head],
        x = p % w,
        y = (p - x) / w;
      sx += x;
      sy += y;
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
      if (x && mask[p - 1]) {
        mask[p - 1] = 0;
        queue[tail++] = p - 1;
      }
      if (x + 1 < w && mask[p + 1]) {
        mask[p + 1] = 0;
        queue[tail++] = p + 1;
      }
      if (y && mask[p - w]) {
        mask[p - w] = 0;
        queue[tail++] = p - w;
      }
      if (y + 1 < h && mask[p + w]) {
        mask[p + w] = 0;
        queue[tail++] = p + w;
      }
    }
    if (minX === 0 || minY === 0 || maxX === w - 1 || maxY === h - 1) continue;
    out.push({
      x: box.left + sx / tail + 0.5,
      y: box.top + sy / tail + 0.5,
      area: tail,
      w: maxX - minX + 1,
      h: maxY - minY + 1,
    });
  }
  return out;
}
const scanSpec = z.strictObject({
  face: z.enum(["front", "back"]),
  searchRadius: z.number().positive(),
  threshold: z.number().int().min(0).max(254).optional(),
  frame: z
    .strictObject({
      left: z.number(),
      bottom: z.number(),
      width: z.number().positive(),
      height: z.number().positive(),
    })
    .optional(),
  mirrorX: z.boolean().default(false),
  mirrorY: z.boolean().default(false),
  areaTolerance: z.number().min(0.1).max(0.9).default(0.5),
});
export function measureScan(input: unknown, bytes: Uint8Array, options: unknown) {
  const t = registrationTarget(input),
    s = scanSpec.parse(options),
    image = parsePgm(bytes);
  if (s.face === "back" && !t.duplex) throw new Error("Simplex target has no back");
  const frame = s.frame ?? { left: 0, bottom: 0, width: t.width, height: t.height };
  const dx = frame.width / image.width,
    dy = frame.height / image.height;
  if (Math.min(t.radius / dx, t.radius / dy) < 1.5)
    throw new Error("Scan resolution too low for target radius");
  const threshold = s.threshold ?? otsuThreshold(image),
    expectedArea = (Math.PI * t.radius * t.radius) / (dx * dy);
  const measurements: { id: string; x: number; y: number; weight: number }[] = [];
  const missed: { id: string; reason: string }[] = [];
  const assigned = new Set<string>();
  for (const m of t.marks) {
    const nominalX = (m.x - frame.left) / dx,
      nominalY = (m.y - frame.bottom) / dy;
    const x = s.mirrorX ? image.width - nominalX : nominalX,
      y = s.mirrorY ? nominalY : image.height - nominalY;
    const margin = s.searchRadius + t.radius * 1.6;
    const box = {
      left: Math.max(0, Math.floor(x - margin / dx)),
      right: Math.min(image.width - 1, Math.ceil(x + margin / dx)),
      top: Math.max(0, Math.floor(y - margin / dy)),
      bottom: Math.min(image.height - 1, Math.ceil(y + margin / dy)),
    };
    const candidates = blobs(image, box, threshold)
      .map((b) => {
        const distance = Math.hypot((b.x - x) * dx, (b.y - y) * dy),
          ratio = b.area / expectedArea;
        const aspect = (b.w * dx) / (b.h * dy);
        return {
          blob: b,
          distance,
          ratio,
          aspect,
          score: distance / s.searchRadius + Math.abs(Math.log(ratio)),
        };
      })
      .filter(
        (c) =>
          c.distance <= s.searchRadius &&
          Math.abs(c.ratio - 1) <= s.areaTolerance &&
          c.aspect >= 0.65 &&
          c.aspect <= 1.54
      )
      .sort((a, b) => a.score - b.score);
    const best = candidates[0];
    if (!best) {
      missed.push({ id: m.id, reason: "missing" });
      continue;
    }
    const point = best.blob,
      id = point.x + "," + point.y;
    if (assigned.has(id) || (candidates[1] && candidates[1].score - best.score < 0.05)) {
      missed.push({ id: m.id, reason: "ambiguous" });
      continue;
    }
    assigned.add(id);
    const u = s.mirrorX ? image.width - point.x : point.x,
      v = s.mirrorY ? point.y : image.height - point.y;
    measurements.push({ id: m.id, x: frame.left + u * dx, y: frame.bottom + v * dy, weight: 1 });
  }
  return {
    sample: { fingerprint: t.fingerprint, face: s.face, measurements },
    threshold,
    missed,
    pixelSize: { x: dx, y: dy },
  };
}
