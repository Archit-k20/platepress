import { createHash } from "node:crypto";
import { parseJob, type Source } from "../job.js";
import { planJob } from "../plan.js";
import { placeArtwork, pt } from "../geometry.js";
import { selectSheets } from "../reprint.js";
import { analyzePdf } from "./analyze.js";
import { evaluatePreflight } from "./evaluate.js";
import { parseProfile } from "./profile.js";
import type { Finding, PreflightReport } from "./model.js";

export interface PlacementAddress {
  sheet: string;
  face: "front" | "back";
  panel: 1 | 2;
  section: string;
  ordinal: number;
}
interface SourceFinding extends Finding {
  addresses: PlacementAddress[];
}
export interface JobSourceReport {
  source: string;
  file: string;
  digest: string | null;
  expectedPages: number;
  inspected: number[];
  report: PreflightReport | null;
  findings: SourceFinding[];
  error: string | null;
}
export async function preflightJob(
  input: unknown,
  load: (source: Source) => Promise<Uint8Array>,
  profile: unknown = "production",
  selection?: unknown
) {
  const job = parseJob(input),
    plan = planJob(job),
    policy = parseProfile(profile);
  const sheets = selection === undefined ? plan.sheets : selectSheets(plan, selection);
  const active = new Map<string, Map<number, PlacementAddress[]>>();
  for (const sheet of sheets)
    for (const face of ["front", "back"] as const) {
      for (const [i, panel] of sheet[face].entries()) {
        const page = panel.page;
        if (page.kind !== "content") continue;
        let pages = active.get(page.source);
        if (!pages) active.set(page.source, (pages = new Map()));
        let placements = pages.get(page.page);
        if (!placements) pages.set(page.page, (placements = []));
        placements.push({
          sheet: sheet.id,
          face,
          panel: i === 0 ? 1 : 2,
          section: page.section,
          ordinal: page.ordinal,
        });
      }
    }
  const sources: JobSourceReport[] = [];
  for (const spec of job.sources) {
    const usage = active.get(spec.id);
    if (!usage) continue;
    const numbers = [...usage.keys()].sort((a, b) => a - b);
    const source: JobSourceReport = {
      source: spec.id,
      file: spec.file,
      digest: null,
      expectedPages: spec.pages,
      inspected: numbers,
      report: null,
      findings: [],
      error: null,
    };
    sources.push(source);
    try {
      const bytes = await load(spec);
      source.digest = createHash("sha256").update(bytes).digest("hex");
      if (source.digest !== spec.sha256) throw new Error("Source digest mismatch");
      const facts = await analyzePdf(bytes, { pages: numbers });
      if (facts.pageCount !== spec.pages)
        throw new Error("Declared source page count differs from artwork");
      source.report = evaluatePreflight(facts, policy);
      for (const f of source.report.findings) {
        source.findings.push({ ...f, addresses: f.page === null ? [] : (usage.get(f.page) ?? []) });
      }
      for (const page of facts.pages) {
        const width = page.boxes.trim.right - page.boxes.trim.left,
          height = page.boxes.trim.top - page.boxes.trim.bottom;
        const placement = {
          x: 0,
          y: 0,
          width: pt(job.trim.width),
          height: pt(job.trim.height),
          turn: 0,
          shiftX: 0,
        };
        let scale: number;
        try {
          scale = placeArtwork(
            { width, height, rotation: page.rotation },
            placement,
            job.fit
          ).scale;
        } catch (e) {
          source.findings.push({
            page: page.number,
            path: "job/panel",
            rule: "job-fit",
            severity: "error",
            message: e instanceof Error ? e.message : String(e),
            evidence: { policy: job.fit, sourceWidthPt: width, sourceHeightPt: height },
            addresses: usage.get(page.number)!,
          });
          continue;
        }
        for (const image of page.images) {
          const target = image.mask ? policy.minimumMaskPpi : policy.minimumPpi;
          const level = policy.overrides["image-density"] ?? "warning";
          if (!image.ppi || !image.visibleBounds || scale === 1 || level === "off") continue;
          const ppi = Math.min(image.ppi.x, image.ppi.y) / scale;
          if (ppi >= target) continue;
          source.findings.push({
            page: page.number,
            path: image.path,
            ...(image.offset === undefined ? {} : { offset: image.offset }),
            rule: "job-image-density",
            severity: level,
            message: "Image density on the imposed sheet is below target",
            evidence: { scale, ppi, minimumPpi: target },
            addresses: usage.get(page.number)!,
          });
        }
      }
    } catch (e) {
      source.error = e instanceof Error ? e.message : String(e);
    }
  }
  return {
    job: plan.jobId,
    fingerprint: plan.fingerprint,
    profile: policy.name,
    sheets: sheets.map((s) => s.id),
    sources,
    pass: sources.every(
      (s) => s.error === null && s.report?.pass && s.findings.every((f) => f.severity !== "error")
    ),
  };
}
