import type { Finding, PreflightReport, Severity } from "./model.js";

export interface FindingChange {
  before: Finding;
  after: Finding;
  severity: "raised" | "lowered" | "same";
  evidenceChanged: boolean;
}
export interface ReportDiff {
  before: string;
  after: string;
  profile: string;
  added: Finding[];
  cleared: Finding[];
  changed: FindingChange[];
  unchanged: number;
  affectedPages: number[];
  newErrors: number;
}

function category(finding: Finding) {
  const e = finding.evidence;
  // Resource names and logical categories distinguish two different fonts or
  // inks at the same path. Measured values remain free to change.
  return JSON.stringify([
    finding.page,
    finding.path,
    finding.rule,
    e.name,
    e.family,
    e.ink,
    e.purpose,
    e.edge,
    e.code,
  ]);
}
function observation(finding: Finding) {
  return JSON.stringify([
    finding.severity,
    finding.message,
    Object.entries(finding.evidence).sort(([a], [b]) => a.localeCompare(b)),
  ]);
}
const ranks: Record<Severity, number> = { info: 0, warning: 1, error: 2 };

export function comparePreflights(before: PreflightReport, after: PreflightReport): ReportDiff {
  if (before.profile !== after.profile || before.policyId !== after.policyId)
    throw new Error("Compare reports under the same preflight profile");
  const groups = new Map<string, { old: Finding[]; current: Finding[] }>();
  function collect(findings: Finding[], side: "old" | "current") {
    for (const f of findings) {
      const key = category(f);
      let bucket = groups.get(key);
      if (!bucket) {
        bucket = { old: [], current: [] };
        groups.set(key, bucket);
      }
      bucket[side].push(f);
    }
  }
  collect(before.findings, "old");
  collect(after.findings, "current");
  const added: Finding[] = [],
