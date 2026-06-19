import { createHash } from "node:crypto";
import { PDFArray, PDFDocument, PDFName, PDFStream, type PDFPage } from "pdf-lib";
import { asDict, boxFrom, elements, entry, nameAt, numberAt } from "./objects.js";
import { describeIntents } from "./resources.js";
import { PageScanner } from "./graphics.js";
import { rotatedSize, type Bounds } from "./geometry.js";
import {
  defaultLimits,
  type AnalysisLimits,
  type PageFacts,
  type PreflightFacts,
} from "./model.js";

export interface ScanOptions {
  limits?: Partial<AnalysisLimits>;
  pages?: readonly number[];
}
const emptyBox = (): Bounds => ({ left: 0, bottom: 0, right: 0, top: 0 });
function rect(
  value: { x: number; y: number; width: number; height: number },
  scale: number
): Bounds {
  return {
    left: value.x * scale,
    bottom: value.y * scale,
    right: (value.x + value.width) * scale,
    top: (value.y + value.height) * scale,
  };
}
function scanPage(page: PDFPage, number: number, limits: AnalysisLimits): PageFacts {
  const facts: PageFacts = {
    number,
    unit: 1,
    rotation: 0,
    display: { width: 0, height: 0 },
    boxes: {
      media: emptyBox(),
      crop: emptyBox(),
      trim: emptyBox(),
      bleed: emptyBox(),
      art: emptyBox(),
      explicitBleed: false,
      explicitTrim: false,
      explicitArt: false,
    },
    annotations: [],
    colors: [],
    fonts: [],
    images: [],
    strokes: [],
    transparency: [],
    issues: [],
    operations: 0,
    paints: 0,
    formCalls: 0,
    contentBytes: 0,
    pathBounds: null,
  };
  const issue = (code: string, message: string, path = "page") =>
    facts.issues.push({ page: number, path, code, message, incomplete: true });
  try {
    const rawUnit = entry(page.node, "UserUnit");
    facts.unit = numberAt(page.node, "UserUnit") ?? 1;
    if (rawUnit && (numberAt(page.node, "UserUnit") === undefined || facts.unit <= 0)) {
      issue("invalid-user-unit", "UserUnit must be a positive number");
      facts.unit = 1;
    }
    const unit = facts.unit;
    facts.rotation = page.getRotation().angle;
    facts.boxes = {
      media: rect(page.getMediaBox(), unit),
      crop: rect(page.getCropBox(), unit),
      bleed: rect(page.getBleedBox(), unit),
      trim: rect(page.getTrimBox(), unit),
      art: rect(page.getArtBox(), unit),
      explicitTrim: page.node.has(PDFName.of("TrimBox")),
      explicitBleed: page.node.has(PDFName.of("BleedBox")),
      explicitArt: page.node.has(PDFName.of("ArtBox")),
    };
    facts.display = rotatedSize(facts.boxes.trim, facts.rotation);
    const annotations = entry(page.node, "Annots");
    if (annotations && !(annotations instanceof PDFArray))
      issue("invalid-annotations", "Page annotations must be an array");
    for (const [i, a] of elements(annotations).entries()) {
      const annotation = asDict(a);
      if (!annotation) {
        issue("invalid-annotation", "Annotation is not a dictionary", "annotation/" + (i + 1));
        continue;
      }
      const flags = numberAt(annotation, "F") ?? 0;
      const hidden = !!(flags & 2);
      facts.annotations.push({
        subtype: nameAt(annotation, "Subtype") ?? "Unknown",
        printable: !!(flags & 4) && !(flags & 3),
        hidden,
        appearance: !!entry(annotation, "AP"),
        rect: boxFrom(entry(annotation, "Rect"), unit),
      });
    }
    const group = asDict(entry(page.node, "Group"));
    if (nameAt(group, "S") === "Transparency")
      facts.transparency.push({
        page: number,
        path: "page",
        fillAlpha: 1,
        strokeAlpha: 1,
        blendMode: "Normal",
        softMask: false,
        group: true,
      });
    const raw = entry(page.node, "Contents");
    const chunks = raw instanceof PDFArray ? elements(raw) : raw ? [raw] : [];
    const streams: PDFStream[] = [];
    for (const value of chunks) {
      if (value instanceof PDFStream) streams.push(value);
      else issue("invalid-content", "Page Contents includes a non-stream");
    }
    new PageScanner(facts, limits).scan(streams, page.node.Resources());
  } catch (e) {
    issue("invalid-page", e instanceof Error ? e.message : String(e));
  }
  return facts;
}

export async function analyzePdf(
  bytes: Uint8Array,
  options: ScanOptions = {}
): Promise<PreflightFacts> {
  const limits = { ...defaultLimits, ...options.limits };
  for (const [key, value] of Object.entries(limits)) {
    if (!Number.isSafeInteger(value) || value <= 0)
      throw new Error("Invalid preflight limit " + key);
  }
  if (bytes.length > limits.maxBytes) throw new Error("PDF exceeds configured input byte limit");
  const doc = await PDFDocument.load(bytes, { updateMetadata: false });
  const pageCount = doc.getPageCount();
  if (pageCount > limits.maxPages) throw new Error("PDF exceeds configured page limit");
  const selected = options.pages === undefined ? undefined : new Set(options.pages);
  if (selected && [...selected].some((n) => !Number.isInteger(n) || n < 1 || n > pageCount))
    throw new Error("Selected page outside document");
  const facts: PreflightFacts = {
    format: 1,
    sha256: createHash("sha256").update(bytes).digest("hex"),
    sizeBytes: bytes.length,
    headerVersion:
      /%PDF-(\d+\.\d+)/.exec(Buffer.from(bytes.subarray(0, 1024)).toString("latin1"))?.[1] ?? null,
    catalogVersion: nameAt(doc.catalog, "Version") ?? null,
    pageCount,
    title: doc.getTitle() ?? null,
    producer: doc.getProducer() ?? null,
    outputIntents: describeIntents(doc.catalog),
    pages: [],
    issues: [],
  };
  for (const [i, page] of doc.getPages().entries()) {
    if (selected && !selected.has(i + 1)) continue;
    facts.pages.push(scanPage(page, i + 1, limits));
  }
  return facts;
}
