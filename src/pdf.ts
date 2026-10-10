import { createHash } from "node:crypto";
import {
  PDFDocument,
  PDFName,
  PDFNumber,
  PDFDict,
  type PDFEmbeddedPage,
  type PDFPage,
  pushGraphicsState,
  popGraphicsState,
  clip,
  endPath,
  rectangle,
  degrees,
} from "pdf-lib";
import { parseJob, type Source } from "./job.js";
import { planJob } from "./plan.js";
import { selectSheets } from "./reprint.js";
import { placeArtwork, pt } from "./geometry.js";
import type { Face } from "./types.js";

export type LoadSource = (source: Source) => Promise<Uint8Array>;

function validatePage(page: PDFPage) {
  const unit = page.node.lookupMaybe(PDFName.of("UserUnit"), PDFNumber)?.asNumber() ?? 1;
  if (unit !== 1) throw new Error("Normalize PDF UserUnit to 1 before imposing");
  const annotations = page.node.Annots();
  for (let i = 0; annotations && i < annotations.size(); i++) {
    const annotation = annotations.lookup(i, PDFDict);
    const flags = annotation.lookupMaybe(PDFName.of("F"), PDFNumber)?.asNumber() ?? 0;
    if (flags & 4 && !(flags & 3))
      throw new Error("Flatten printable PDF annotations before imposing");
  }
}

interface Artwork {
  width: number;
  height: number;
  rotation: number;
  embedded?: PDFEmbeddedPage;
}

export async function renderJob(
  input: unknown,
  load: LoadSource,
  selection?: unknown
): Promise<Uint8Array> {
  const job = parseJob(input);
  const plan = planJob(job);
  const sheets = selection === undefined ? plan.sheets : selectSheets(plan, selection);
  const sources = new Map(job.sources.map((s) => [s.id, s]));
  const documents = new Map<string, PDFDocument>();
  const artwork = new Map<string, Artwork>();
  const out = await PDFDocument.create({ updateMetadata: false });
  out.setTitle(job.id);
  out.setProducer("Platepress");

  async function loadPage(id: string, number: number) {
    const key = id + ":" + number;
    const cached = artwork.get(key);
    if (cached) return cached;
    let doc = documents.get(id);
    if (!doc) {
      const spec = sources.get(id)!;
      const bytes = await load(spec);
      if (createHash("sha256").update(bytes).digest("hex") !== spec.sha256) {
        throw new Error("Source digest mismatch: " + id);
      }
      doc = await PDFDocument.load(bytes, { updateMetadata: false });
      if (doc.getPageCount() !== spec.pages) throw new Error("Source page count mismatch: " + id);
      documents.set(id, doc);
    }
    const page = doc.getPage(number - 1);
    validatePage(page);
    const { x, y, width, height } = page.getTrimBox();
    const item: Artwork = { width, height, rotation: page.getRotation().angle };
    if (![x, y, width, height].every(Number.isFinite) || width <= 0 || height <= 0) {
      throw new Error("Invalid TrimBox on source " + id + " page " + number);
    }
    if (page.node.Contents()) {
      item.embedded = await out.embedPage(page, {
        left: x,
        bottom: y,
        right: x + width,
        top: y + height,
      });
    }
    artwork.set(key, item);
    return item;
  }

  async function drawFace(width: number, height: number, face: Face) {
    const side = out.addPage([pt(width), pt(height)]);
    for (const panel of face) {
      if (panel.page.kind === "blank") continue;
      const src = await loadPage(panel.page.source, panel.page.page);
      const frame = {
        x: pt(panel.x),
        y: pt(panel.y),
        width: pt(job.trim.width),
        height: pt(job.trim.height),
        shiftX: pt(panel.shiftX),
        turn: panel.rotation,
      };
      const at = placeArtwork(src, frame, job.fit);
      if (!src.embedded) continue;
      side.pushOperators(
        pushGraphicsState(),
        rectangle(frame.x, frame.y, frame.width, frame.height),
        clip(),
        endPath()
      );
      side.drawPage(src.embedded, {
        x: at.x,
        y: at.y,
        xScale: at.scale,
        yScale: at.scale,
        rotate: degrees(at.degrees),
      });
      side.pushOperators(popGraphicsState());
    }
  }
  for (const sheet of sheets) {
    await drawFace(sheet.width, sheet.height, sheet.front);
    await drawFace(sheet.width, sheet.height, sheet.back);
  }
  return out.save({ addDefaultPage: false });
}
