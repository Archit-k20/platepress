import { pt } from "../geometry.js";
import { PDFDocument, type PDFPage, rgb, StandardFonts } from "pdf-lib";
import type { CoverLayout, Guide } from "./wrap.js";

const palette: Record<Guide["kind"], string> = {
  cut: "#9e362a",
  fold: "#365e96",
  hinge: "#795aa4",
  board: "#2d7461",
  glue: "#955d20",
};
const escape = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c]!
  );
const mm = (u: number) => (u / 1000).toFixed(2);
export function coverProof(layout: CoverLayout) {
  const { width, height } = layout.sheet;
  const guides = layout.guides.map((g) => {
    const dashed = g.kind === "fold" || g.kind === "hinge" ? ' stroke-dasharray="1800 950"' : "";
    return `<line x1="${g.x1}" y1="${height - g.y1}" x2="${g.x2}" y2="${height - g.y2}" stroke="${palette[g.kind]}"${dashed}/>`;
  });
  const panels = layout.panels.map((p) => {
    const b = p.box,
      x = b.x + b.width / 2,
      y = height - b.y - b.height / 2;
    const safe = p.safe
      ? `<rect x="${p.safe.x}" y="${height - p.safe.y - p.safe.height}" width="${p.safe.width}" height="${p.safe.height}" fill="none" stroke="#789093" stroke-width="160" stroke-dasharray="700 500"/>`
      : "";
    const length = Math.max(p.id.length, mm(b.width).length + 4);
    const size = Math.min(4500, b.height / 6, b.width / (length * 0.65));
    return `<g><title>${escape(p.id)}, ${mm(b.width)} mm</title>${safe}<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}">${escape(p.id)}<tspan x="${x}" dy="1.4em">${mm(b.width)} mm</tspan></text></g>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${mm(width)}mm" height="${mm(height)}mm" viewBox="0 0 ${width} ${height}">
<title>${escape(layout.job)} – ${layout.kind} drawing</title>
<rect width="100%" height="100%" fill="white"/>
<g font-family="sans-serif" fill="#213941">${panels.join("\n")}</g>
<g stroke-width="230" fill="none">${guides.join("\n")}</g></svg>`;
}
export function coverPageBoxes(page: PDFPage, layout: CoverLayout) {
