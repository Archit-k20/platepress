import { degrees, PDFDocument, type PDFEmbeddedPage } from "pdf-lib";
import { planJob } from "./plan.js";
import { planGang, type GangTile } from "./gang.js";
import { renderJob, type LoadSource } from "./pdf.js";
import { pt } from "./geometry.js";

export async function renderGang(job: unknown, spec: unknown, load: LoadSource) {
  const plan = planJob(job);
  const layout = planGang(plan, spec);
  const needed = new Set(layout.parents.flatMap((p) => p.front.map((t) => t.sheet)));
  const forms = plan.sheets.filter((s) => needed.has(s.id));
  const selection = { fingerprint: plan.fingerprint, sheets: forms.map((s) => s.id) };
  const source = await PDFDocument.load(await renderJob(job, load, selection), {
    updateMetadata: false,
  });
  const out = await PDFDocument.create({ updateMetadata: false });
  out.setProducer("Platepress");
  out.setTitle(plan.jobId + " / " + layout.stock);
  const cache = new Map<string, { front?: PDFEmbeddedPage; back?: PDFEmbeddedPage }>();
  for (const [i, sheet] of forms.entries()) {
    const pair: { front?: PDFEmbeddedPage; back?: PDFEmbeddedPage } = {};
    for (const [offset, face] of (["front", "back"] as const).entries()) {
      const original = source.getPage(2 * i + offset);
      if (original.node.Contents()) pair[face] = await out.embedPage(original);
    }
    cache.set(sheet.id, pair);
  }
  function face(tiles: GangTile[], side: "front" | "back") {
    const page = out.addPage([pt(layout.width), pt(layout.height)]);
    for (const tile of tiles) {
      const embedded = cache.get(tile.sheet)![side];
      if (!embedded) continue;
      const x = tile.x + (tile.rotation === 90 || tile.rotation === 180 ? tile.width : 0);
      const y = tile.y + (tile.rotation === 180 || tile.rotation === 270 ? tile.height : 0);
      page.drawPage(embedded, { x: pt(x), y: pt(y), rotate: degrees(tile.rotation) });
    }
  }
  for (const parent of layout.parents) {
    face(parent.front, "front");
    face(parent.back, "back");
  }
  return out.save({ addDefaultPage: false });
}
