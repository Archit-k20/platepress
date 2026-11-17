import { parseJob, type Job, type Page, type Face } from "../src/index.js";

export function job(count = 12, maxSheets = 4): Job {
  return parseJob({
    version: 1,
    id: "catalogue",
    trim: { width: 100_000, height: 140_000 },
    sources: [{ id: "art", file: "pages.pdf", pages: count, sha256: "a".repeat(64) }],
    stocks: [{ id: "uncoated", width: 210_000, height: 148_000, maxSheets, creepPerSheet: 120 }],
    sections: [
      { id: "body", source: "art", stock: "uncoated", ranges: [{ first: 1, last: count }] },
    ],
  });
}

export function number(page: Page) {
  return page.kind === "content" ? page.page : page.reason;
}
export function pair(face: Face) {
  return face.map((p) => number(p.page));
}
