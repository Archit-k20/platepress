import { createHash } from "node:crypto";
import { PDFDocument, PDFName, PDFString } from "pdf-lib";
import { expect, it } from "vitest";
import {
  artworkJobImpact,
  artworkManifest,
  compareArtwork,
  compareArtworkManifests,
  preflightJob,
} from "../src/preflight/index.js";
import { planJob } from "../src/plan.js";
import { selectSheets } from "../src/reprint.js";
function digest(bytes: Uint8Array) {
  return createHash("sha256").update(bytes).digest("hex");
}
async function book(
  values: number[],
  options: {
    flate?: boolean;
    font?: string;
    title?: string;
    trim?: number;
    extra?: boolean;
    intent?: string;
  } = {}
) {
  const pdf = await PDFDocument.create({ updateMetadata: false }),
    c = pdf.context;
  if (options.extra) c.register(c.obj({ Unused: PDFString.of("unused") }));
  const font = c.register(
    c.obj({ Type: "Font", Subtype: "Type1", BaseFont: options.font ?? "Courier" })
  );
  pdf.setTitle(options.title ?? "job");
  for (const v of values) {
    const page = pdf.addPage([144, 216]),
      ops = "0 " + v + " m 50 75 l S";
    const stream = options.flate ? c.flateStream(ops) : c.stream(ops);
    page.node.set(PDFName.of("Contents"), c.register(stream));
    page.node.set(PDFName.of("Resources"), c.obj({ Font: { Body: font } }));
    if (options.trim !== undefined) page.setTrimBox(0, 0, options.trim, 216);
  }
  if (options.intent)
    pdf.catalog.set(
      PDFName.of("OutputIntents"),
      c.obj([
        c.register(
          c.obj({ Type: "OutputIntent", OutputConditionIdentifier: PDFString.of(options.intent) })
        ),
      ])
    );
  return pdf.save();
}
function job(bytes: Uint8Array, pages: number) {
  return {
    id: "review",
    version: 1,
    trim: { width: 50800, height: 76200 },
    fit: "exact",
    sources: [{ id: "src", file: "src.pdf", pages, sha256: digest(bytes) }],
    stocks: [{ id: "body", width: 105000, height: 80000, maxSheets: 1 }],
    sections: [{ id: "main", stock: "body", source: "src", ranges: [{ first: 1, last: pages }] }],
  };
}
