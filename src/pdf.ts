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
