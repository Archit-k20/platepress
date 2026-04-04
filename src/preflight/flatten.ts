import { createHash } from "node:crypto";
import { PDFArray, PDFDict, PDFDocument, PDFName, PDFNumber, PDFStream } from "pdf-lib";
import { z } from "zod";
import { ContentReader } from "./content.js";
import {
  asDict,
  boxFrom,
  dictAt,
  elements,
  entry,
  nameAt,
  numberAt,
  numbers,
  streamBytes,
} from "./objects.js";
import { finiteMatrix, identity, transformedBox, type Bounds, type Matrix } from "./geometry.js";
import { pageSelectionSchema, readLabels, selectPhysicalPages } from "./labels.js";
const recipe = z.strictObject({
  sourceDigest: z.string().regex(/^[0-9a-f]{64}$/),
  pages: pageSelectionSchema.optional(),
  subtypes: z.array(z.string().min(1)).min(1).optional(),
  unresolved: z.enum(["stop", "keep"]).default("stop"),
});
export type FlattenRecipe = z.input<typeof recipe>;
export interface FlattenItem {
  page: number;
  annotation: number;
  subtype: string;
  state: string | null;
  rect: Bounds;
  appearanceBox: Bounds;
  placement: Matrix;
}
export interface FlattenPlan {
  source: string;
  canApply: boolean;
  items: FlattenItem[];
  blocked: { page: number; annotation: number; subtype: string; reason: string }[];
  printableCandidates: number;
  unresolved: "stop" | "keep";
}
interface Ready {
  item: FlattenItem;
  dict: PDFDict;
  appearance: PDFStream;
}
function normalized(b: Bounds): Bounds {
  return {
    left: Math.min(b.left, b.right),
    right: Math.max(b.left, b.right),
    bottom: Math.min(b.bottom, b.top),
    top: Math.max(b.bottom, b.top),
  };
}
function requirePositive(b: Bounds | null, name: string) {
  if (
    !b ||
    ![b.left, b.right, b.bottom, b.top].every(Number.isFinite) ||
    b.right <= b.left ||
    b.top <= b.bottom
  )
    throw new Error("Missing or degenerate " + name);
  return b;
}
function inheritedName(dict: PDFDict, key: string) {
  const visited = new Set<PDFDict>();
  let node: PDFDict | undefined = dict;
  while (node) {
    if (visited.has(node) || visited.size > 64) throw new Error("Cyclic field parent chain");
    visited.add(node);
    const value = nameAt(node, key);
    if (value !== undefined) return value;
    node = dictAt(node, "Parent");
  }
  return null;
}
function chooseAppearance(dict: PDFDict) {
  const normal = entry(dictAt(dict, "AP"), "N");
  if (normal instanceof PDFStream) return { stream: normal, state: null };
  if (!(normal instanceof PDFDict)) throw new Error("Missing normal appearance stream");
  const state = nameAt(dict, "AS") ?? inheritedName(dict, "V");
  if (!state) throw new Error("Stateful appearance has no selected state");
  const value = entry(normal, state);
  if (!(value instanceof PDFStream))
    throw new Error("Missing normal appearance for state " + state);
  return { stream: value, state };
}
function prepareItem(
  doc: PDFDocument,
  dict: PDFDict,
  page: number,
  index: number,
  subtype: string
): Ready {
  const leaf = doc.getPage(page - 1),
    flags = numberAt(dict, "F") ?? 0;
  if (flags & 16 && leaf.getRotation().angle % 360 !== 0)
    throw new Error("NoRotate annotation requires rotated-device placement");
  if (entry(dict, "OC")) throw new Error("Annotation depends on optional content");
  if ((numberAt(dict, "CA") ?? 1) !== 1 || (nameAt(dict, "BM") && nameAt(dict, "BM") !== "Normal"))
    throw new Error("Annotation sets external opacity or blend mode");
  if (subtype === "Widget") {
    if (elements(entry(dict, "Kids")).length)
      throw new Error("Merged widget owns other field nodes");
    if (inheritedName(dict, "FT") === "Sig")
      throw new Error("Signature widgets require a dedicated signature workflow");
    const acro = dictAt(doc.catalog, "AcroForm");
    if (entry(acro, "XFA") || entry(acro, "NeedAppearances")?.toString() === "true")
      throw new Error("Widget appearance can be regenerated from the form");
  }
  const { stream, state } = chooseAppearance(dict),
    sub = nameAt(stream.dict, "Subtype");
  if (sub && sub !== "Form") throw new Error("Normal appearance is not a Form XObject");
  const raw = boxFrom(entry(dict, "Rect")),
    rect = requirePositive(raw ? normalized(raw) : null, "annotation rectangle");
  const box = requirePositive(boxFrom(entry(stream.dict, "BBox")), "appearance BBox");
  const values = entry(stream.dict, "Matrix"),
    matrix = values ? numbers(values) : identity;
  if (!finiteMatrix(matrix)) throw new Error("Invalid appearance transformation");
  const appearanceBox = requirePositive(transformedBox(matrix, box), "transformed appearance BBox");
  const sx = (rect.right - rect.left) / (appearanceBox.right - appearanceBox.left),
    sy = (rect.top - rect.bottom) / (appearanceBox.top - appearanceBox.bottom);
  const placement: Matrix = [
    sx,
    0,
    0,
    sy,
    rect.left - appearanceBox.left * sx,
    rect.bottom - appearanceBox.bottom * sy,
  ];
  return {
    item: { page, annotation: index, subtype, state, rect, appearanceBox, placement },
    dict,
    appearance: stream,
  };
}
function checkedContents(doc: PDFDocument, page: number) {
  const raw = entry(doc.getPage(page - 1).node, "Contents");
  const listing = raw instanceof PDFArray ? elements(raw) : raw ? [raw] : [];
  let remaining = 32 * 1024 * 1024,
    balance = 0,
    inText = false;
  const chunks = listing.flatMap((v) => {
    if (!(v instanceof PDFStream)) throw new Error("Page content array contains a non-stream");
    const bytes = streamBytes(v, remaining);
    remaining -= bytes.length;
    return [bytes, Buffer.from("\n")];
  });
  for (const op of new ContentReader(Buffer.concat(chunks)).operations()) {
    if (op.name === "q") balance++;
    if (op.name === "Q" && --balance < 0)
      throw new Error("Page content restores outside its graphics scope");
    if (op.name === "BT") {
      if (inText) throw new Error("Nested page text object");
      inText = true;
    }
    if (op.name === "ET") {
      if (!inText) throw new Error("Unexpected text-object end");
      inText = false;
    }
  }
  if (balance !== 0 || inText)
    throw new Error("Page content has an unbalanced graphics or text state");
}
async function prepare(bytes: Uint8Array, spec: unknown) {
  const cfg = recipe.parse(spec),
    source = createHash("sha256").update(bytes).digest("hex");
  if (source !== cfg.sourceDigest)
    throw new Error("Flatten recipe belongs to another PDF revision");
  if (bytes.length > 256 * 1024 * 1024) throw new Error("Flatten input exceeds 256 MiB");
  const doc = await PDFDocument.load(bytes, { updateMetadata: false }),
    labels = readLabels(doc),
    selected = selectPhysicalPages(labels, cfg.pages);
  const plan: FlattenPlan = {
    source,
    items: [],
    blocked: [],
