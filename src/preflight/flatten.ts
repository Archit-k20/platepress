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
    printableCandidates: 0,
    canApply: false,
    unresolved: cfg.unresolved,
  };
  const ready = new Map<number, Ready[]>();
  for (const page of new Set(selected)) {
    const candidates: Ready[] = [];
    for (const [i, obj] of elements(entry(doc.getPage(page - 1).node, "Annots")).entries()) {
      const a = asDict(obj),
        f = numberAt(a, "F") ?? 0,
        subtype = nameAt(a, "Subtype") ?? "Unknown";
      if (!a || !(f & 4) || f & 3 || (cfg.subtypes && !cfg.subtypes.includes(subtype))) continue;
      plan.printableCandidates++;
      try {
        candidates.push(prepareItem(doc, a, page, i + 1, subtype));
      } catch (e) {
        plan.blocked.push({
          page,
          annotation: i + 1,
          subtype,
          reason: e instanceof Error ? e.message : String(e),
        });
      }
    }
    if (!candidates.length) continue;
    // Remaining annotations always render above page artwork. Moving an annotation
    // below an earlier unflattened printable one would invert their stacking order.
    const earlier = elements(entry(doc.getPage(page - 1).node, "Annots"));
    const acceptedIds = new Set(candidates.map((c) => c.item.annotation));
    const boundary = earlier.findIndex((obj, i) => {
      const flags = numberAt(asDict(obj), "F") ?? 0;
      return !!(flags & 4) && !(flags & 3) && !acceptedIds.has(i + 1);
    });
    const safe =
      boundary === -1
        ? candidates
        : candidates.filter((c) => {
            if (c.item.annotation <= boundary) return true;
            plan.blocked.push({
              page,
              annotation: c.item.annotation,
              subtype: c.item.subtype,
              reason: "Earlier printable annotation must retain stacking order",
            });
            return false;
          });
    if (!safe.length) continue;
    try {
      checkedContents(doc, page);
    } catch (e) {
      for (const { item } of safe)
        plan.blocked.push({
          page,
          annotation: item.annotation,
          subtype: item.subtype,
          reason: e instanceof Error ? e.message : String(e),
        });
      continue;
    }
    plan.items.push(...safe.map((c) => c.item));
    ready.set(page, safe);
  }
  plan.canApply = !plan.blocked.length || cfg.unresolved === "keep";
  return { doc, ready, plan };
}
export async function previewAnnotationFlatten(bytes: Uint8Array, spec: unknown) {
  return (await prepare(bytes, spec)).plan;
}
function detachFields(doc: PDFDocument, removedWidgets: Set<PDFDict>) {
  if (!removedWidgets.size) return;
  const acro = dictAt(doc.catalog, "AcroForm"),
    roots = entry(acro, "Fields");
  if (!acro || !(roots instanceof PDFArray)) return;
  const pruned = new Set<PDFDict>(),
    active = new Set<PDFDict>();
  function filter(input: PDFArray, depth: number): PDFArray {
    if (depth > 64) throw new Error("Cannot prune an over-deep form tree");
    const out = PDFArray.withContext(doc.context);
    for (const raw of input.asArray()) {
      const node = asDict(doc.context.lookup(raw));
      if (!node) {
        out.push(raw);
        continue;
      }
      if (active.has(node)) throw new Error("Cannot prune a cyclic form tree");
      if (removedWidgets.has(node)) {
        pruned.add(node);
        continue;
      }
      const kids = entry(node, "Kids");
      if (kids instanceof PDFArray && kids.size()) {
        active.add(node);
        const child = filter(kids, depth + 1);
        active.delete(node);
        if (child.size() !== kids.size()) {
          if (!child.size()) {
            pruned.add(node);
            continue;
          }
          node.set(PDFName.of("Kids"), child);
        }
      }
      out.push(raw);
    }
    return out;
  }
  acro.set(PDFName.of("Fields"), filter(roots, 0));
  const calc = entry(acro, "CO");
  if (calc instanceof PDFArray) {
    const keep = PDFArray.withContext(doc.context);
    for (const raw of calc.asArray())
      if (!pruned.has(asDict(doc.context.lookup(raw))!)) keep.push(raw);
    acro.set(PDFName.of("CO"), keep);
  }
}
export async function flattenAnnotations(bytes: Uint8Array, spec: unknown) {
  const { doc, plan, ready } = await prepare(bytes, spec);
  if (!plan.canApply)
    throw new Error("Cannot flatten all selected appearances: " + plan.blocked[0].reason);
  if (!plan.items.length) return { bytes: new Uint8Array(bytes), plan };
  const c = doc.context,
    removed = new Set<PDFDict>();
  for (const [page, candidates] of ready) {
    const leaf = doc.getPage(page - 1).node;
    const resources = leaf.Resources()?.clone(c) ?? PDFDict.withContext(c);
    const xobjects = dictAt(resources, "XObject")?.clone(c) ?? PDFDict.withContext(c);
    const ops: string[] = [];
    let next = 1;
    for (const { item, dict, appearance } of candidates) {
      let name: PDFName;
      do {
        name = PDFName.of("PlatepressAppearance" + next++);
      } while (xobjects.has(name));
      // Retain the form's original Matrix: placement maps its already
      // transformed bounding box onto the annotation rectangle.
      let reference = c.getObjectRef(appearance);
      if (!reference || !nameAt(appearance.dict, "Subtype")) {
        const local = appearance.clone(c);
        local.dict.set(PDFName.of("Subtype"), PDFName.of("Form"));
        reference = c.register(local);
      }
      xobjects.set(name, reference);
      ops.push(
        "q " +
          item.placement.map((v) => PDFNumber.of(v).toString()).join(" ") +
          " cm " +
          name.toString() +
          " Do Q"
      );
      if (item.subtype === "Widget") removed.add(dict);
    }
    resources.set(PDFName.of("XObject"), xobjects);
    leaf.set(PDFName.of("Resources"), resources);
    const src = leaf.get(PDFName.of("Contents")),
      old = src ? c.lookup(src) : undefined,
      arr = PDFArray.withContext(c);
    if (src && old) {
      arr.push(c.register(c.flateStream("q\n")));
      if (old instanceof PDFArray) old.asArray().forEach((v) => arr.push(v));
      else arr.push(src);
      arr.push(c.register(c.flateStream("\nQ\n")));
    }
    arr.push(c.register(c.flateStream(ops.join("\n"))));
    leaf.set(PDFName.of("Contents"), arr);
    const annots = leaf.Annots()!,
      retained = PDFArray.withContext(c),
      indices = new Set(candidates.map((v) => v.item.annotation));
    annots.asArray().forEach((v, i) => {
      if (!indices.has(i + 1)) retained.push(v);
    });
    if (retained.size()) leaf.set(PDFName.of("Annots"), retained);
    else leaf.delete(PDFName.of("Annots"));
  }
  detachFields(doc, removed);
  return { plan, bytes: await doc.save({ addDefaultPage: false, updateFieldAppearances: false }) };
}
