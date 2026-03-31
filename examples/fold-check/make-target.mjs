import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { createHash } from "node:crypto";
import { writeFile } from "node:fs/promises";

// Print this target duplex, fold each sheet, nest outside-in, then read the
// arrows and folios. Asymmetric corner marks expose a mirrored or inverted face.
const pdf = await PDFDocument.create({ updateMetadata: false });
const font = await pdf.embedFont(StandardFonts.HelveticaBold);
const pt = (mm) => (mm * 72) / 25.4;
for (let n = 1; n <= 12; n++) {
  const w = pt(100),
    h = pt(140);
  const page = pdf.addPage([w, h]);
  page.drawRectangle({ x: 0, y: 0, width: w, height: h, color: rgb(1, 1, 1) });
  page.drawRectangle({ x: 0, y: h - 19, width: w, height: 19, color: rgb(0.08, 0.18, 0.25) });
  page.drawText("HEAD  /  FOLD CHECK", { x: 11, y: h - 14, font, size: 9, color: rgb(1, 1, 1) });
  const label = String(n).padStart(2, "0");
  page.drawText(label, {
    x: (w - font.widthOfTextAtSize(label, 72)) / 2,
    y: h / 2 - 24,
    size: 72,
    font,
  });
  page.drawText(n % 2 ? "RECTO" : "VERSO", { x: 12, y: 22, font, size: 11 });
  page.drawCircle({ x: w - 16, y: 16, size: 5, color: rgb(0.12, 0.45, 0.33) });
}
const bytes = await pdf.save();
const digest = createHash("sha256").update(bytes).digest("hex");
const source = { id: "target", file: "target.pdf", pages: 12, sha256: digest };
const job = {
  version: 1,
  id: "fold-check",
  trim: { width: 100000, height: 140000 },
  binding: "left",
  back: "upright",
  distribution: "balance",
  fit: "exact",
  stocks: [{ id: "text", width: 210000, height: 148000, maxSheets: 3, creepPerSheet: 100 }],
  sources: [source],
  sections: [{ id: "sequence", stock: "text", source: "target", ranges: [{ first: 1, last: 12 }] }],
};
await writeFile(new URL("./target.pdf", import.meta.url), bytes);
await writeFile(new URL("./job.json", import.meta.url), JSON.stringify(job, null, 2) + "\n");
