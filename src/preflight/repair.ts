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
  if (op.clipToMedia) {
    const media = state.boxes.media;
    box = {
      left: Math.max(media.left, box.left),
      right: Math.min(media.right, box.right),
      top: Math.min(media.top, box.top),
      bottom: Math.max(media.bottom, box.bottom),
    };
  }
  if (box.right <= box.left || box.top <= box.bottom)
    throw new Error("Repair would create an empty page box");
  if (!contains(state.boxes.media, box))
    throw new Error("Repair would place a page box outside MediaBox");
  return box;
}
function identical(a: Bounds, b: Bounds) {
  return a.left === b.left && a.right === b.right && a.bottom === b.bottom && a.top === b.top;
}
function prepare(doc: PDFDocument, digest: string, input: unknown) {
  const spec = recipe.parse(input);
  if (spec.sourceDigest !== digest)
    throw new Error("Repair recipe belongs to a different source revision");
  const pages = states(doc),
    originalLabels = readLabels(doc);
  let labels = originalLabels,
    unchangedOperations = 0;
  const changes: RepairChange[] = [];
  const seenPages = new Set<number>();
  for (const op of spec.operations) {
    const beforeCount = changes.length;
    if (op.op === "labels") {
      const expanded = expandLabels(op.ranges, pages.length);
      const affected = expanded
        .filter((row, i) => row.label !== labels.pages[i].label)
        .map((p) => p.page);
      const normalized = [...op.ranges].sort((a, b) => a.first - b.first);
      if (normalized[0].first !== 1)
        normalized.unshift({ first: 1, start: 1, style: "D", prefix: "" });
      // Two recipes can produce the same current labels but different numbering
      // on pages appended later. Preserve an explicitly requested range boundary.
      if (
        JSON.stringify(labels.ranges.map((r) => [r.first, r.prefix, r.style, r.start])) !==
        JSON.stringify(normalized.map((r) => [r.first, r.prefix, r.style, r.start]))
      ) {
        changes.push({ kind: "labels", ranges: normalized, affectedPages: affected });
        affected.forEach((n) => seenPages.add(n));
        labels = { ranges: normalized, pages: expanded, warnings: [] };
      }
    } else {
      for (const index of new Set(selectPhysicalPages(labels, op.pages))) {
        const s = pages[index - 1];
        let change: RepairChange | undefined;
        if (op.op === "rotate") {
          if (op.mode === "add" && s.rotation % 90 !== 0)
            throw new Error("Cannot compose rotation with a non-orthogonal page at " + index);
          const newRotation =
            (((op.quarterTurns * 90 + (op.mode === "add" ? s.rotation : 0)) % 360) + 360) % 360;
          if (s.rotation !== newRotation) {
            change = { kind: "rotate", page: index, before: s.rotation, after: newRotation };
            s.rotation = newRotation;
          }
        } else if (op.op === "box") {
          const explicit = s.explicit.has(op.target);
          if (!(op.onlyIfMissing && explicit)) {
            const next = plannedBox(s, op),
              old = s.boxes[op.target];
            if (!identical(old, next) || !explicit) {
              change = {
                kind: "box",
                page: index,
                target: op.target,
                before: { ...old },
                after: next,
                explicitBefore: explicit,
              };
              s.boxes[op.target] = next;
              s.explicit.add(op.target);
              if (op.target === "crop")
                for (const dependent of ["trim", "bleed", "art"] as const) {
                  if (!s.explicit.has(dependent)) s.boxes[dependent] = { ...next };
                }
            }
          }
        } else {
          const removed = s.annotations.filter(
            (a) =>
              op.match === "all" ||
              (op.match === "links"
                ? a.type === "Link"
                : op.match === "printable"
                  ? a.printable
                  : !a.printable)
          );
          if (removed.length) {
            const ids = new Set(removed.map((a) => a.index));
            s.annotations = s.annotations.filter((a) => !ids.has(a.index));
            change = { kind: "drop-annotations", page: index, removedOriginalIndices: [...ids] };
          }
        }
        if (change) {
          changes.push(change);
          seenPages.add(index);
        }
      }
    }
    if (changes.length === beforeCount) unchangedOperations++;
  }
  return {
    digest,
    changes,
    pages: [...seenPages].sort((a, b) => a - b),
    unchangedOperations,
  } satisfies RepairPlan;
}
export async function previewPdfRepair(bytes: Uint8Array, spec: unknown) {
  const doc = await PDFDocument.load(bytes, { updateMetadata: false });
  return prepare(doc, sha(bytes), spec);
}
export async function applyPdfRepair(bytes: Uint8Array, spec: unknown) {
  const doc = await PDFDocument.load(bytes, { updateMetadata: false });
  const plan = prepare(doc, sha(bytes), spec),
    removed = new Map<number, Set<number>>();
  if (!plan.changes.length) return { plan, bytes: new Uint8Array(bytes) };
  for (const change of plan.changes) {
    if (change.kind === "labels") {
      const nums = PDFArray.withContext(doc.context);
      for (const range of change.ranges) {
        const dict = PDFDict.withContext(doc.context);
        if (range.prefix) dict.set(PDFName.of("P"), PDFHexString.fromText(range.prefix));
        if (range.style) dict.set(PDFName.of("S"), PDFName.of(range.style));
        if (range.start !== 1) dict.set(PDFName.of("St"), PDFNumber.of(range.start));
        nums.push(PDFNumber.of(range.first - 1));
        nums.push(dict);
      }
      doc.catalog.set(PDFName.of("PageLabels"), doc.context.obj({ Nums: nums }));
      continue;
    }
    const page = doc.getPage(change.page - 1);
    if (change.kind === "rotate") {
      page.setRotation(degrees(change.after));
      continue;
    }
    if (change.kind === "drop-annotations") {
      let ids = removed.get(change.page);
      if (!ids) removed.set(change.page, (ids = new Set()));
      change.removedOriginalIndices.forEach((id) => ids.add(id));
      continue;
    }
    const b = change.after,
      unit = numberAt(page.node, "UserUnit") ?? 1;
    page.node.set(
      PDFName.of(keys[change.target]),
      doc.context.obj([b.left / unit, b.bottom / unit, b.right / unit, b.top / unit])
    );
  }
  for (const [number, ids] of removed) {
    const page = doc.getPage(number - 1),
      old = page.node.Annots();
    if (!old) continue;
    const keep = PDFArray.withContext(doc.context);
    old.asArray().forEach((v, i) => {
      if (!ids.has(i)) keep.push(v);
    });
    if (keep.size()) page.node.set(PDFName.of("Annots"), keep);
    else page.node.delete(PDFName.of("Annots"));
  }
  return { plan, bytes: await doc.save({ addDefaultPage: false, updateFieldAppearances: false }) };
}
