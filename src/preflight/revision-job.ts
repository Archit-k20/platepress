import { parseJob } from "../job.js";
import { planJob } from "../plan.js";
import { artworkManifest } from "./page-signature.js";
import { compareArtworkManifests } from "./page-match.js";

export interface ImpactPanel {
  sheet: string;
  face: "front" | "back";
  panel: 1 | 2;
  sourcePage: number;
  section: string;
  ordinal: number;
  disposition: "changed" | "source-page-removed" | "retained";
}
export async function artworkJobImpact(
  jobInput: unknown,
  sourceId: string,
  previous: Uint8Array,
  replacement: Uint8Array
) {
  const job = parseJob(jobInput),
    source = job.sources.find((s) => s.id === sourceId);
  if (!source) throw new Error("Unknown source in artwork revision " + sourceId);
  const old = await artworkManifest(previous);
  if (old.source !== source.sha256 || old.pages.length !== source.pages)
    throw new Error("Original artwork differs from the job's declared source");
  const current = await artworkManifest(replacement),
    comparison = compareArtworkManifests(old, current);
  const changed = new Set(comparison.physicalChanges),
    plan = planJob(job);
  const addresses: ImpactPanel[] = [],
    affectedSheets = new Set<string>(),
    missingPages = new Set<number>();
  const revision = {
    ...job,
    sources: job.sources.map((s) =>
      s.id === sourceId ? { ...s, sha256: current.source, pages: current.pages.length } : s
    ),
  };
  for (const sheet of plan.sheets) {
    for (const face of ["front", "back"] as const)
      for (const [index, panel] of sheet[face].entries()) {
        const p = panel.page;
        if (p.kind !== "content" || p.source !== sourceId) continue;
        const disposition =
          p.page > current.pages.length
            ? "source-page-removed"
            : changed.has(p.page)
              ? "changed"
              : "retained";
        if (disposition === "source-page-removed") missingPages.add(p.page);
        if (disposition !== "retained") affectedSheets.add(sheet.id);
        addresses.push({
          sheet: sheet.id,
          face,
          panel: index === 0 ? 1 : 2,
          sourcePage: p.page,
          section: p.section,
          ordinal: p.ordinal,
          disposition,
        });
      }
  }
  const next = missingPages.size ? null : planJob(revision);
  const changedSheets = plan.sheets.filter((s) => affectedSheets.has(s.id)).map((s) => s.id);
  return {
    source: sourceId,
    oldPlan: plan.fingerprint,
    newPlan: next?.fingerprint ?? null,
    original: old.source,
    replacement: current.source,
    oldPages: old.pages.length,
    newPages: current.pages.length,
    pagesNeedingRemap: [...missingPages].sort((a, b) => a - b),
    affectedSheets: changedSheets,
    panels: addresses,
    changedDocumentDependencies: comparison.changedDocumentDependencies,
    physicalChanges: comparison.physicalChanges,
    structuralWarnings: comparison.issues,
    replacementJob: next ? revision : null,
    reprint:
      next && changedSheets.length
        ? { fingerprint: next.fingerprint, sheets: changedSheets }
        : null,
  };
}
