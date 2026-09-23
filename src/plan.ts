import { createHash } from "node:crypto";
import { parseJob, type Job, type Stock } from "./job.js";
import { gather, partition } from "./gather.js";
import type { Page, Panel, Face, Sheet, Plan, Signature } from "./types.js";

function digest(value: unknown) {
  return createHash("sha256").update(JSON.stringify(value)).digest("hex");
}

function face(job: Job, stock: Stock, depth: number, pair: [Page, Page], turned: boolean): Face {
  // A half-turn changes panel order as well as the orientation of each image.
  const swap = (job.binding === "right") !== turned;
  const ordered = swap ? [pair[1], pair[0]] : pair;
  const shift = depth * stock.creepPerSheet;
  if (shift >= job.trim.width)
    throw new Error("Creep consumes the entire trim width on stock " + stock.id);
  function panel(page: Page, right: boolean): Panel {
    return {
      page,
      x: stock.width / 2 - (right ? 0 : job.trim.width),
      y: (stock.height - job.trim.height) / 2,
      shiftX: right ? -shift : shift,
      rotation: turned ? 180 : 0,
    };
  }
  return [panel(ordered[0], false), panel(ordered[1], true)];
}

function faceIdentity(panels: Face, hashes: Map<string, string>) {
  return panels.map(({ page, x, y, shiftX, rotation }) => [
    page.kind === "content" ? [hashes.get(page.source), page.page] : null,
    x,
    y,
    shiftX,
    rotation,
  ]);
}

export function planJob(input: unknown): Plan {
  const job = parseJob(input);
  const hashes = new Map(job.sources.map((s) => [s.id, s.sha256]));
  const signatures: Signature[] = [];
  const sheets: Sheet[] = [];
  let contentPages = 0;
  let firstFolio = 1;
  for (const group of gather(job)) {
    let start = 0;
    for (const end of partition(group, job.distribution)) {
      const pages = group.pages.slice(start, end);
      start = end;
      contentPages += pages.filter((p) => p.kind === "content").length;
      while (pages.length % 4) pages.push({ kind: "blank", reason: "fold-padding" });
      const number = signatures.length + 1;
