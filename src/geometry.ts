import type { Job } from "./job.js";

export const pt = (microns: number) => (microns * 72) / 25_400;

export interface Placement {
  x: number;
  y: number;
  scale: number;
  degrees: number;
}

// PDF page /Rotate is clockwise in displayed coordinates. pdf-lib's drawPage
// uses counterclockwise angles in bottom-left-origin sheet coordinates.
export function placeArtwork(
  source: { width: number; height: number; rotation: number },
  frame: { x: number; y: number; width: number; height: number; shiftX: number; turn: number },
  fit: Job["fit"]
): Placement {
  const rotation = (((frame.turn - source.rotation) % 360) + 360) % 360;
  if (![0, 90, 180, 270].includes(rotation))
    throw new Error("PDF page rotation must be a quarter turn");
  const quarter = rotation === 90 || rotation === 270;
  const w = quarter ? source.height : source.width;
  const h = quarter ? source.width : source.height;
  if (![w, h].every((n) => Number.isFinite(n) && n > 0))
    throw new Error("Invalid source trim dimensions");
  if (fit === "exact" && (Math.abs(w - frame.width) > 0.05 || Math.abs(h - frame.height) > 0.05)) {
    throw new Error("Source trim differs from the job trim in exact-fit mode");
  }
  const scale =
    fit === "contain"
      ? Math.min(frame.width / w, frame.height / h)
      : fit === "cover"
        ? Math.max(frame.width / w, frame.height / h)
        : 1;
  const x = frame.x + frame.shiftX + (frame.width - w * scale) / 2;
  const y = frame.y + (frame.height - h * scale) / 2;
  // Translate the rotated bounding box so its minimum remains at (x,y).
  return {
    x: x + (rotation === 90 || rotation === 180 ? w * scale : 0),
    y: y + (rotation === 180 || rotation === 270 ? h * scale : 0),
    scale,
    degrees: rotation,
  };
}
