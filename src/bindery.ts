import type { Plan, Sheet, Face, Panel } from "./types.js";
import { selectSheets } from "./reprint.js";

// A side ticket can be attached to a stack after a selective reprint. Preserve
// signature/depth addresses even when an entire neighboring stack is missing.
export function binderyTicket(plan: Plan, selection?: unknown) {
  const sheets = selection === undefined ? plan.sheets : selectSheets(plan, selection);
  const included = new Set(sheets.map((s) => s.id));
  return {
    fingerprint: plan.fingerprint,
    gatherings: plan.signatures
      .filter((sig) => sig.sheetIds.some((id) => included.has(id)))
      .map((sig) => ({
        signature: sig.number,
        stock: sig.stock,
        firstFolio: sig.firstFolio,
        lastFolio: sig.firstFolio + sig.pages - 1,
        nestOutsideIn: sig.sheetIds.filter((id) => included.has(id)),
        requiresExisting: sig.sheetIds.filter((id) => !included.has(id)),
      })),
  };
}

function escape(text: string) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
function panelLabel(panel: Panel): string {
  return panel.page.kind === "blank"
    ? panel.page.reason
    : panel.page.section +
        " / " +
        panel.page.ordinal +
        " (" +
        panel.page.source +
        " p" +
        panel.page.page +
        ")";
}

export function layoutProof(plan: Plan, sheetId: string): string {
  const sheet = plan.sheets.find((s) => s.id === sheetId);
  if (!sheet) throw new Error("Unknown proof sheet: " + sheetId);
  return proofSvg(sheet, plan);
}

function proofSvg(sheet: Sheet, plan: Plan) {
  const maxWidth = 720;
  const maxHeight = 400;
  const scale = Math.min(maxWidth / sheet.width, maxHeight / sheet.height);
  const w = sheet.width * scale,
    h = sheet.height * scale;
  const trimW = plan.trim.width * scale,
    trimH = plan.trim.height * scale;
  const blocks: string[] = [];
  function drawFace(face: Face, label: string, top: number) {
    blocks.push(
      `<g transform="translate(16 ${top})"><text y="-8">${label}</text>`,
      `<rect width="${w}" height="${h}" fill="#fff" stroke="#223"/>`
    );
    for (const panel of face) {
      const x = panel.x * scale,
        y = h - (panel.y + plan.trim.height) * scale;
      const cx = x + trimW / 2,
        cy = y + trimH / 2;
      const fill = panel.page.kind === "blank" ? "#e5e7eb" : "#e8f6ee";
      blocks.push(
        `<rect x="${x}" y="${y}" width="${trimW}" height="${trimH}" fill="${fill}" stroke="#566"/>`,
        `<g transform="translate(${cx + panel.shiftX * scale} ${cy}) rotate(${panel.rotation})">`,
        `<path d="M0 -14 v-14 m-4 4 4 -4 4 4" fill="none" stroke="#223"/>`,
        `<text text-anchor="middle" font-size="${Math.min(12, trimW / 11)}">${escape(panelLabel(panel))}</text></g>`
      );
    }
    blocks.push(
      `<path d="M${w / 2} 0 v${h}" fill="none" stroke="#a43" stroke-dasharray="5 4"/></g>`
    );
  }
  drawFace(sheet.front, "Front", 52);
  drawFace(sheet.back, "Back", h + 90);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w + 32} ${2 * h + 106}" font-family="sans-serif"><title>${escape(plan.jobId)} ${sheet.id}</title><text x="16" y="17">${escape(plan.jobId)} · ${sheet.id} · ${escape(sheet.stock)}</text>${blocks.join("")}</svg>`;
}
