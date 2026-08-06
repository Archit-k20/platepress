import { createHash } from "node:crypto";
import { PDFDocument } from "pdf-lib";

// Runs of pages with identical trim geometry make mixed-size or rotated inserts visible.
export async function inspectPdf(bytes: Uint8Array) {
  const document = await PDFDocument.load(bytes, { updateMetadata: false });
  const spans: {
    first: number;
    last: number;
    widthPt: number;
    heightPt: number;
    rotation: number;
  }[] = [];
  for (const [index, page] of document.getPages().entries()) {
    const { width, height } = page.getTrimBox();
    const rotation = page.getRotation().angle;
    const last = spans.at(-1);
    if (last && last.widthPt === width && last.heightPt === height && last.rotation === rotation) {
      last.last = index + 1;
    } else {
      spans.push({ first: index + 1, last: index + 1, widthPt: width, heightPt: height, rotation });
    }
  }
  return {
    pages: document.getPageCount(),
    sha256: createHash("sha256").update(bytes).digest("hex"),
    spans,
  };
}
