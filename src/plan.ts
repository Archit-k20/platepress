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
      const sheetIds: string[] = [];
      const stock = group.stock;
      for (let depth = 0; depth < pages.length / 4; depth++) {
        const lo = depth * 2;
        const hi = pages.length - 1 - lo;
        const front = face(job, stock, depth, [pages[hi], pages[lo]], false);
        const back = face(
          job,
          stock,
          depth,
          [pages[lo + 1], pages[hi - 1]],
          job.back === "rotate-180"
        );
        const id =
          "S" + number.toString().padStart(3, "0") + "-" + (depth + 1).toString().padStart(2, "0");
        const media = [
          1,
          stock.id,
          stock.width,
          stock.height,
          job.trim.width,
          job.trim.height,
          job.fit,
        ];
        const frontHash = digest([...media, faceIdentity(front, hashes)]);
        const backHash = digest([...media, faceIdentity(back, hashes)]);
        const printHash = digest([frontHash, backHash]);
        sheets.push({
          id,
          stock: stock.id,
          signature: number,
          depth,
          width: stock.width,
          height: stock.height,
          front,
          back,
          frontHash,
          backHash,
          printHash,
        });
        sheetIds.push(id);
      }
      signatures.push({ number, stock: stock.id, firstFolio, pages: pages.length, sheetIds });
      firstFolio += pages.length;
    }
  }
  // Bind reprint requests to logical addresses as well as the printable job.
  const fingerprint = digest([
    1,
    job.id,
    sheets.map((s) => [s.id, s.printHash, [...s.front, ...s.back].map((p) => p.page)]),
  ]);
  return {
    version: 1,
    jobId: job.id,
    fingerprint,
    trim: job.trim,
    fit: job.fit,
    signatures,
    sheets,
    contentPages,
    blankPages: sheets.length * 4 - contentPages,
  };
}
