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
