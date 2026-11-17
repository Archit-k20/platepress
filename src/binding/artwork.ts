import { z } from "zod";
import { createHash } from "node:crypto";
import {
  PDFDocument,
  PDFName,
  PDFNumber,
  degrees,
  pushGraphicsState,
  popGraphicsState,
  rectangle,
  clip,
  endPath,
  type PDFEmbeddedPage,
} from "pdf-lib";
import { pt, placeArtwork } from "../geometry.js";
import { coverPageBoxes } from "./proof.js";
import type { CoverLayout, Rect } from "./wrap.js";

const image = z.strictObject({
  id: z.string().min(1),
  file: z.string().min(1),
  sha256: z.string().regex(/^[0-9a-f]{64}$/),
});
const layer = z.strictObject({
  target: z.string().min(1),
  source: z.string().min(1),
  page: z.number().int().positive(),
  fit: z.enum(["exact", "contain", "cover"]).default("cover"),
  area: z.enum(["panel", "safe"]).default("panel"),
  turn: z.union([z.literal(0), z.literal(90), z.literal(180), z.literal(270)]).default(0),
});
const face = z.array(layer).max(512);
const composition = z.strictObject({
  sources: z.array(image).min(1).max(128),
  outside: face.min(1),
  inside: face.min(1).optional(),
  backing: z.enum(["long-edge", "short-edge"]).default("long-edge"),
});
export type ArtLoader = (file: string) => Promise<Uint8Array>;
function targetRect(
  layout: CoverLayout,
  l: z.output<typeof layer>,
  side: "outside" | "inside",
  backing: string
): Rect {
  let box: Rect;
  if (l.target === "spread") {
    if (l.area === "safe") throw new Error("A spread-wide layer has no individual safe area");
    box = layout.sheet;
  } else {
    const p = layout.panels.find((p) => p.id === l.target);
    if (!p) throw new Error("Unknown cover panel " + l.target);
    const r = l.area === "safe" ? p.safe : p.box;
    if (!r) throw new Error("No safe area on " + l.target);
    box = r;
  }
  if (side === "outside") return box;
  return backing === "long-edge"
    ? { ...box, x: layout.sheet.width - box.x - box.width }
    : { ...box, y: layout.sheet.height - box.y - box.height };
}
export async function renderCover(layout: CoverLayout, input: unknown, load: ArtLoader) {
  const c = composition.parse(input);
  const out = await PDFDocument.create({ updateMetadata: false });
  const sources = new Map(c.sources.map((s) => [s.id, s]));
  if (sources.size !== c.sources.length) throw new Error("Duplicate cover source");
  const docs = new Map<string, PDFDocument>();
  const cache = new Map<
    string,
    { width: number; height: number; rotation: number; art: PDFEmbeddedPage | null }
  >();
  async function artwork(id: string, n: number) {
    const key = JSON.stringify([id, n]),
      known = cache.get(key);
    if (known) return known;
    const source = sources.get(id);
    if (!source) throw new Error("Unknown cover source " + id);
    let doc = docs.get(id);
    if (!doc) {
      const bytes = await load(source.file);
      if (createHash("sha256").update(bytes).digest("hex") !== source.sha256)
        throw new Error("Cover source digest mismatch for " + id);
      doc = await PDFDocument.load(bytes, { updateMetadata: false });
      docs.set(id, doc);
    }
    if (n > doc.getPageCount()) throw new Error("Cover artwork page exceeds source " + id);
    const page = doc.getPage(n - 1);
    if ((page.node.lookupMaybe(PDFName.of("UserUnit"), PDFNumber)?.asNumber() ?? 1) !== 1)
      throw new Error("Normalize cover source UserUnit before composition");
    if (page.node.Annots()?.size())
      throw new Error("Flatten source annotations before cover composition");
    const { x, y, width, height } = page.getTrimBox();
    if (![x, y, width, height].every(Number.isFinite) || width <= 0 || height <= 0)
      throw new Error("Invalid source TrimBox");
    const art = page.node.Contents()
      ? await out.embedPage(page, { left: x, bottom: y, right: x + width, top: y + height })
      : null;
    const result = { width, height, rotation: page.getRotation().angle, art };
    cache.set(key, result);
    return result;
  }
  async function draw(layers: z.output<typeof face>, side: "outside" | "inside") {
    const page = out.addPage([pt(layout.sheet.width), pt(layout.sheet.height)]);
    coverPageBoxes(page, layout);
    for (const l of layers) {
      const rect = targetRect(layout, l, side, c.backing);
      const frame = {
        x: pt(rect.x),
        y: pt(rect.y),
        width: pt(rect.width),
        height: pt(rect.height),
        shiftX: 0,
        turn: l.turn,
      };
      const src = await artwork(l.source, l.page);
      const p = placeArtwork(src, frame, l.fit);
      if (!src.art) continue;
      page.pushOperators(
        pushGraphicsState(),
        rectangle(frame.x, frame.y, frame.width, frame.height),
        clip(),
        endPath()
      );
      page.drawPage(src.art, {
        x: p.x,
        y: p.y,
        xScale: p.scale,
        yScale: p.scale,
        rotate: degrees(p.degrees),
      });
      page.pushOperators(popGraphicsState());
    }
  }
  out.setTitle(layout.job + " " + layout.kind);
  out.setProducer("Platepress");
  await draw(c.outside, "outside");
  if (c.inside) await draw(c.inside, "inside");
  return out.save({ addDefaultPage: false });
}
