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
    spans.push({ start: offset, end: offset + length, tag: signature });
    const key = offset + "-" + length;
    const block = r.sub(offset, length, signature);
    tag.type = block.signature(0);
    if (block.u32(4) !== 0) issue("reserved-bytes", "Tag reserved bytes are nonzero", signature);
    if (blocks.has(key)) tag.value = blocks.get(key)!;
    else {
      try {
        tag.value = decodeTag(block);
      } catch (e) {
        issue("invalid-tag", e instanceof Error ? e.message : String(e), signature);
      }
      blocks.set(key, tag.value);
    }
  }
  spans.sort((a, b) => a.start - b.start || b.end - a.end);
  let active: (typeof spans)[number] | undefined;
  for (const span of spans) {
    if (active && active.start === span.start && active.end === span.end) continue;
    if (active && span.start < active.end)
      issue("overlapping-tags", "Tag data partially overlaps " + active.tag, span.tag);
    if (!active || span.end > active.end) active = span;
  }
  const rawId = Buffer.from(bytes.subarray(84, 100)).toString("hex"),
    computedId = profileFingerprint(bytes);
  if (major >= 4 && !/^0+$/.test(rawId) && rawId !== computedId)
    issue("profile-id", "Stored profile ID differs from computed ID");
  const date = dateTime(r);
  if (!date) issue("profile-date", "Creation date is invalid");
  const renderingIntent = r.u32(64);
  if (renderingIntent > 3) issue("rendering-intent", "Unknown rendering intent");
  const desc = tags.find((t) => t.signature === "desc")?.value;
  const description =
    desc?.kind === "text"
      ? desc.text
      : desc?.kind === "localized"
        ? chooseLocalized(desc.strings)
        : null;
  const flags = r.u32(44);
  return {
    sha256: createHash("sha256").update(bytes).digest("hex"),
    declaredSize,
    actualSize: bytes.length,
    version: [major, minor, patch].join("."),
    profileClass: r.signature(12),
    deviceSpace: r.signature(16),
    pcs: r.signature(20),
    channels: channelCount(r.signature(16)),
    date,
    platform: r.signature(40),
    manufacturer: r.signature(48),
    model: r.signature(52),
    creator: r.signature(80),
    renderingIntent,
    white: r.xyz(68),
    embedded: !!(flags & 1),
    independent: !(flags & 2),
    profileId: rawId,
    computedId,
    description,
    tags,
    issues,
  };
}

export function sampleMatrixProfile(profile: IccReport, device: readonly number[]) {
  if (profile.pcs !== "XYZ ")
    throw new Error("Matrix sampling requires an XYZ profile connection space");
  if (!profile.white.every((v) => Number.isFinite(v) && v > 0))
    throw new Error("Matrix profile has an invalid reference white");
  if (device.some((x) => !Number.isFinite(x) || x < 0 || x > 1))
    throw new Error("Device sample outside 0–1");
  const find = (key: string) => profile.tags.find((t) => t.signature === key)?.value;
  const xyz = (key: string) => {
    const value = find(key);
    if (value?.kind !== "xyz" || value.values.length !== 1)
      throw new Error("Missing XYZ tag " + key);
    return value.values[0];
  };
  const tone = (key: string): ToneCurve => {
    const value = find(key);
    if (value?.kind !== "curve") throw new Error("Missing TRC " + key);
    return value.curve;
  };
  let pcs: [number, number, number];
  if (profile.deviceSpace === "RGB " && device.length === 3) {
    const [r, g, b] = ["r", "g", "b"].map((channel, i) =>
      evaluateCurve(tone(channel + "TRC"), device[i])
    );
    const columns = ["rXYZ", "gXYZ", "bXYZ"].map(xyz);
    const component = (i: number) => r * columns[0][i] + g * columns[1][i] + b * columns[2][i];
    pcs = [component(0), component(1), component(2)];
  } else if (profile.deviceSpace === "GRAY" && device.length === 1) {
    const g = evaluateCurve(tone("kTRC"), device[0]);
    pcs = [profile.white[0] * g, profile.white[1] * g, profile.white[2] * g];
  } else throw new Error("Matrix sampling supports matching RGB and gray device tuples");
  if (!pcs.every(Number.isFinite)) throw new Error("Profile curves produce nonfinite color");
  return { device: [...device], xyz: pcs, lab: labFromXyz(pcs, profile.white) };
}

export async function embeddedIntents(bytes: Uint8Array) {
  const pdf = await PDFDocument.load(bytes, { updateMetadata: false });
  return elements(entry(pdf.catalog, "OutputIntents")).map((item, index) => {
    const dict = asDict(item),
      stream = entry(dict, "DestOutputProfile");
    const identifier = textAt(dict, "OutputConditionIdentifier") ?? null;
    let profile: IccReport | null = null,
      error: string | null = null;
    if (stream instanceof PDFStream) {
      try {
        profile = inspectIcc(streamBytes(stream, 64 * 1024 * 1024));
      } catch (e) {
        error = e instanceof Error ? e.message : String(e);
      }
    } else error = "Output intent has no embedded destination profile";
    const channels = numberAt(asDict(stream), "N") ?? null;
    return {
      index: index + 1,
      identifier,
      declaredChannels: channels,
      profile,
      error,
      channelsMatch:
        channels === null || profile?.channels === null || !profile
          ? null
          : channels === profile.channels,
    };
  });
}
