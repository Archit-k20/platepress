import { createHash } from "node:crypto";
import { PDFDocument, PDFStream } from "pdf-lib";
import { asDict, elements, entry, numberAt, streamBytes, textAt } from "./objects.js";
import { IccReader, labFromXyz } from "./icc-reader.js";
import {
  chooseLocalized,
  decodeTag,
  evaluateCurve,
  type IccTagValue,
  type ToneCurve,
} from "./icc-tags.js";

export interface IccTag {
  signature: string;
  offset: number;
  length: number;
  type: string;
  value: IccTagValue | null;
}
export interface IccIssue {
  code: string;
  tag: string | null;
  message: string;
}
export interface IccReport {
  sha256: string;
  declaredSize: number;
  actualSize: number;
  version: string;
  profileClass: string;
  deviceSpace: string;
  pcs: string;
  channels: number | null;
  date: string | null;
  platform: string;
  manufacturer: string;
  model: string;
  creator: string;
  renderingIntent: number;
  white: [number, number, number];
  embedded: boolean;
  independent: boolean;
  profileId: string;
  computedId: string;
  description: string | null;
  tags: IccTag[];
  issues: IccIssue[];
}
export function channelCount(signature: string): number | null {
  const wellKnown: Record<string, number> = {
    GRAY: 1,
    "RGB ": 3,
    CMYK: 4,
    "CMY ": 3,
    "Lab ": 3,
    "XYZ ": 3,
    "Yxy ": 3,
    YCbr: 3,
    "Luv ": 3,
    LuvK: 4,
    "HSV ": 3,
    "HLS ": 3,
  };
  if (Object.hasOwn(wellKnown, signature)) return wellKnown[signature];
  const match = /^([2-9A-F])CLR$/.exec(signature);
  return match ? parseInt(match[1], 16) : null;
}
function dateTime(r: IccReader) {
  const [year, month, day, hour, minute, second] = [24, 26, 28, 30, 32, 34].map((at) => r.u16(at));
  if (year < 1 || month < 1 || month > 12 || day < 1 || hour > 23 || minute > 59 || second > 59)
    return null;
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  date.setUTCHours(hour, minute, second, 0);
  return date.getUTCMonth() === month - 1 ? date.toISOString() : null;
}
export function profileFingerprint(bytes: Uint8Array) {
  if (bytes.length < 128) throw new Error("ICC header is incomplete");
  const length = new IccReader(bytes).u32(0);
  if (length < 128 || length > bytes.length) throw new Error("Invalid ICC declared size");
  const hash = createHash("md5");
  let previous = 0;
  for (const [at, size] of [
    [44, 4],
    [64, 4],
    [84, 16],
  ]) {
    hash.update(bytes.subarray(previous, at));
    hash.update(new Uint8Array(size));
    previous = at + size;
  }
  return hash.update(bytes.subarray(previous, length)).digest("hex");
}
export function inspectIcc(bytes: Uint8Array): IccReport {
  const source = new IccReader(bytes);
  source.require(0, 132);
  if (source.signature(36) !== "acsp") throw new Error("Missing ICC profile signature");
  const declaredSize = source.u32(0);
  if (declaredSize < 132 || declaredSize > bytes.length)
    throw new Error("Invalid ICC declared size");
  const r = source.sub(0, declaredSize, "ICC profile"),
    issues: IccIssue[] = [];
  const issue = (code: string, message: string, tag: string | null = null) =>
    issues.push({ code, tag, message });
  if (bytes.length !== declaredSize)
    issue("trailing-data", "Profile contains bytes after its declared end");
  const major = r.u8(8),
    minor = r.u8(9) >> 4,
    patch = r.u8(9) & 15;
  const count = r.u32(128);
  if (count > 65535) throw new Error("ICC tag directory exceeds supported count");
  r.require(132, count * 12);
  const directoryEnd = 132 + count * 12,
    tags: IccTag[] = [],
    names = new Set<string>();
  const blocks = new Map<string, IccTagValue | null>();
  const spans: { start: number; end: number; tag: string }[] = [];
  for (let i = 0; i < count; i++) {
    const at = 132 + i * 12,
      signature = r.signature(at),
      offset = r.u32(at + 4),
      length = r.u32(at + 8);
    if (names.has(signature)) issue("duplicate-tag", "Duplicate tag signature", signature);
    names.add(signature);
    const tag: IccTag = { signature, offset, length, type: "", value: null };
    tags.push(tag);
    if (offset % 4) issue("tag-alignment", "Tag block starts on a non-word boundary", signature);
    if (offset < directoryEnd || length < 8 || length > declaredSize - offset) {
      issue("tag-bounds", "Tag length or offset lies outside the data area", signature);
      continue;
    }
