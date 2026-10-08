import { createHash } from "node:crypto";
import { z } from "zod";
import { PDFArray, PDFDict, PDFDocument, PDFHexString, PDFName, PDFNumber, degrees } from "pdf-lib";
import { contains, type Bounds } from "./geometry.js";
import { asDict, elements, entry, nameAt, numberAt } from "./objects.js";
import {
  expandLabels,
  pageSelectionSchema,
  readLabels,
  selectPhysicalPages,
  type LabelRange,
} from "./labels.js";

const key = z.enum(["media", "crop", "trim", "bleed", "art"]);
const writable = z.enum(["crop", "trim", "bleed", "art"]);
type BoxKey = z.infer<typeof key>;
type WritableBox = z.infer<typeof writable>;
const edges = z.strictObject({
  left: z.number().finite(),
  right: z.number().finite(),
  bottom: z.number().finite(),
  top: z.number().finite(),
});
const rect = z.strictObject({
  left: z.number().finite(),
  bottom: z.number().finite(),
  right: z.number().finite(),
  top: z.number().finite(),
});
const shape = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("exact"), bounds: rect }),
  z.strictObject({ kind: z.literal("copy"), from: key }),
  z.strictObject({ kind: z.literal("inset"), from: key, edges }),
  z.strictObject({ kind: z.literal("outset"), from: key, edges }),
]);
const selection = pageSelectionSchema.optional();
const ops = z.discriminatedUnion("op", [
  z.strictObject({
    op: z.literal("box"),
    pages: selection,
    target: writable,
    shape,
    clipToMedia: z.boolean().default(false),
    onlyIfMissing: z.boolean().default(false),
  }),
  z.strictObject({
    op: z.literal("rotate"),
    pages: selection,
    quarterTurns: z.number().int().min(-3).max(3),
    mode: z.enum(["add", "set"]).default("add"),
  }),
  z.strictObject({
    op: z.literal("drop-annotations"),
    pages: selection,
    match: z.enum(["nonprinting", "printable", "links", "all"]),
  }),
  z.strictObject({
    op: z.literal("labels"),
    ranges: z
      .array(
        z.strictObject({
          first: z.number().int().min(1),
          prefix: z.string().max(256).default(""),
          style: z.enum(["D", "R", "r", "A", "a", ""]),
          start: z.number().int().min(1).default(1),
        })
      )
      .min(1)
      .max(4096),
  }),
]);
const recipe = z.strictObject({
  version: z.literal(1),
  sourceDigest: z.string().regex(/^[0-9a-f]{64}$/),
  operations: z.array(ops).min(1).max(4096),
});
type Operation = z.infer<typeof ops>;
export type RepairRecipe = z.input<typeof recipe>;
const keys: Record<BoxKey, string> = {
  media: "MediaBox",
  crop: "CropBox",
  trim: "TrimBox",
  bleed: "BleedBox",
  art: "ArtBox",
};

interface State {
  boxes: Record<BoxKey, Bounds>;
  explicit: Set<BoxKey>;
  unit: number;
  rotation: number;
  annotations: { index: number; type: string; printable: boolean }[];
}
type RepairChange =
  | {
      kind: "box";
      page: number;
      target: WritableBox;
      before: Bounds;
      after: Bounds;
      explicitBefore: boolean;
    }
  | { kind: "rotate"; page: number; before: number; after: number }
  | { kind: "drop-annotations"; page: number; removedOriginalIndices: number[] }
  | { kind: "labels"; ranges: LabelRange[]; affectedPages: number[] };
export interface RepairPlan {
  digest: string;
  changes: RepairChange[];
  pages: number[];
  unchangedOperations: number;
}

const sha = (bytes: Uint8Array) => createHash("sha256").update(bytes).digest("hex");
function physical(
  rect: { x: number; y: number; width: number; height: number },
  unit: number
): Bounds {
  return {
    left: rect.x * unit,
    bottom: rect.y * unit,
    right: (rect.x + rect.width) * unit,
    top: (rect.y + rect.height) * unit,
  };
}
function states(doc: PDFDocument): State[] {
  return doc.getPages().map((page, index) => {
    const unit = numberAt(page.node, "UserUnit") ?? 1;
    if (!(unit > 0)) throw new Error("Invalid UserUnit at page " + (index + 1));
    return {
      unit,
      rotation: page.getRotation().angle,
      boxes: {
        media: physical(page.getMediaBox(), unit),
        crop: physical(page.getCropBox(), unit),
        trim: physical(page.getTrimBox(), unit),
        bleed: physical(page.getBleedBox(), unit),
        art: physical(page.getArtBox(), unit),
      },
      explicit: new Set(
        (Object.keys(keys) as BoxKey[]).filter((k) =>
          k === "crop" || k === "media"
            ? !!page.node.getInheritableAttribute(PDFName.of(keys[k]))
            : page.node.has(PDFName.of(keys[k]))
        )
      ),
      annotations: elements(entry(page.node, "Annots")).map((a, i) => {
        const item = asDict(a),
          flags = numberAt(item, "F") ?? 0;
        return {
          index: i,
          type: nameAt(item, "Subtype") ?? "Unknown",
          printable: !!(flags & 4) && !(flags & 3),
        };
      }),
    };
  });
}
function plannedBox(state: State, op: Extract<Operation, { op: "box" }>) {
  const s = op.shape;
  let box = { ...(s.kind === "exact" ? s.bounds : state.boxes[s.from]) };
  if (s.kind === "inset" || s.kind === "outset") {
    const sign = s.kind === "inset" ? 1 : -1;
    box = {
      left: box.left + sign * s.edges.left,
      right: box.right - sign * s.edges.right,
      top: box.top - sign * s.edges.top,
      bottom: box.bottom + sign * s.edges.bottom,
    };
  }
