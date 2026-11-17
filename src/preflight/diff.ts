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
    cleared: Finding[] = [],
    changed: FindingChange[] = [];
  let unchanged = 0;
  for (const { old, current } of groups.values()) {
    const prior = new Map<string, Finding[]>();
    for (const f of old) {
      const k = observation(f);
      let set = prior.get(k);
      if (!set) prior.set(k, (set = []));
      set.push(f);
    }
    const remaining: Finding[] = [];
    for (const f of current) {
      const exact = prior.get(observation(f));
      if (exact?.length) {
        exact.pop();
        unchanged++;
      } else remaining.push(f);
    }
    const compareOffset = (a: Finding, b: Finding) => (a.offset ?? -1) - (b.offset ?? -1);
    const unmatched = [...prior.values()].flat().sort(compareOffset);
    remaining.sort(compareOffset);
    const paired = Math.min(unmatched.length, remaining.length);
    for (let i = 0; i < paired; i++) {
      const a = unmatched[i],
        b = remaining[i];
      const level = ranks[b.severity] - ranks[a.severity];
      changed.push({
        before: a,
        after: b,
        severity: level > 0 ? "raised" : level < 0 ? "lowered" : "same",
        evidenceChanged:
          observation({ ...a, severity: b.severity, message: b.message }) !== observation(b),
      });
    }
    added.push(...remaining.slice(paired));
    cleared.push(...unmatched.slice(paired));
  }
  const pages = new Set<number>();
  for (const f of [...added, ...cleared, ...changed.map((x) => x.after)])
    if (f.page !== null) pages.add(f.page);
  return {
    before: before.facts.sha256,
    after: after.facts.sha256,
    profile: after.profile,
    added,
    cleared,
    changed,
    unchanged,
    affectedPages: [...pages].sort((a, b) => a - b),
    newErrors:
      added.filter((f) => f.severity === "error").length +
      changed.filter((c) => c.severity === "raised" && c.after.severity === "error").length,
  };
}
