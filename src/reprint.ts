import { z } from "zod";
import type { Plan, Sheet } from "./types.js";

const pageQuery = z.strictObject({
  section: z.string().min(1),
  first: z.number().int().min(1).max(100_000),
  last: z.number().int().min(1).max(100_000),
});
const requestSchema = z.strictObject({
  fingerprint: z.string(),
  sheets: z.array(z.string()).max(100_000).default([]),
  pages: z.array(pageQuery).max(4096).default([]),
});

// Section ordinals count occurrences. The same PDF page may appear twice in a section.
export function selectSheets(plan: Plan, input: unknown): Sheet[] {
  const request = requestSchema.parse(input);
  if (request.fingerprint !== plan.fingerprint)
    throw new Error("Reprint request belongs to a different plan revision");
  const selected = new Set(request.sheets);
  const sheetIds = new Set(plan.sheets.map((s) => s.id));
  for (const id of selected) if (!sheetIds.has(id)) throw new Error("Unknown sheet: " + id);
  if (request.pages.length) {
    const sections = new Map<string, string[]>();
    for (const sheet of plan.sheets) {
      for (const { page } of [...sheet.front, ...sheet.back]) {
        if (page.kind !== "content") continue;
        let lookup = sections.get(page.section);
        if (!lookup) sections.set(page.section, (lookup = []));
        lookup[page.ordinal - 1] = sheet.id;
      }
    }
    for (const query of request.pages) {
      const lookup = sections.get(query.section);
      if (!lookup || query.last > lookup.length || query.first > query.last) {
        throw new Error(
          "Unknown or reversed section range: " +
            query.section +
            " " +
            query.first +
            "-" +
            query.last
        );
      }
      for (let n = query.first; n <= query.last; n++) selected.add(lookup[n - 1]);
    }
  }
  if (!selected.size) throw new Error("A reprint request must select at least one sheet");
  return plan.sheets.filter((sheet) => selected.has(sheet.id));
}

export function comparePlans(before: Plan, after: Plan) {
  if (before.jobId !== after.jobId) throw new Error("Revisions must belong to the same job");
  const previous = new Map(before.sheets.map((s) => [s.id, s.printHash]));
  const added: string[] = [];
  const changed: string[] = [];
  const retained: string[] = [];
  for (const sheet of after.sheets) {
    const hash = previous.get(sheet.id);
    if (hash === undefined) added.push(sheet.id);
    else if (hash !== sheet.printHash) changed.push(sheet.id);
    else retained.push(sheet.id);
    previous.delete(sheet.id);
  }
  const retainedIds = new Set(retained);
  return {
    from: before.fingerprint,
    to: after.fingerprint,
    added,
    changed,
    retained,
    retired: [...previous.keys()],
    reprint:
      added.length || changed.length
        ? {
            fingerprint: after.fingerprint,
            sheets: after.sheets.filter((s) => !retainedIds.has(s.id)).map((s) => s.id),
          }
        : null,
  };
}
