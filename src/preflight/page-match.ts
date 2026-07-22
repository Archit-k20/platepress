import { z } from "zod";
import { artworkManifest, type ArtworkManifest, type PageSignature } from "./page-signature.js";
type Part = "geometry" | "content" | "resources" | "annotations";
const pieces: Part[] = ["geometry", "content", "resources", "annotations"];
type Reason = "operator" | "artwork" | "label" | "content" | "anchored-position";
interface Link {
  before: number;
  after: number;
  reason: Reason;
}
const options = z.strictObject({
  pairs: z
    .array(
      z.strictObject({ before: z.number().int().positive(), after: z.number().int().positive() })
    )
    .max(4096)
    .default([]),
  inferPositions: z.boolean().default(true),
});
export interface PageMatch extends Link {
  previousLabel: string;
  currentLabel: string;
  labelChanged: boolean;
  changed: Part[];
  incomplete: boolean;
  moved: boolean;
}
export interface ArtworkDiff {
  before: string;
  after: string;
  matches: PageMatch[];
  added: number[];
  removed: number[];
  physicalChanges: number[];
  changedDocumentDependencies: string[];
  issues: { revision: "before" | "after"; message: string }[];
}
function groupBy<T>(values: T[], key: (v: T) => string | null) {
  const groups = new Map<string, T[]>();
  for (const v of values) {
    const k = key(v);
    if (k === null) continue;
    const current = groups.get(k);
    if (current) current.push(v);
    else groups.set(k, [v]);
  }
  return groups;
}
/** Reordering is relative to matched pages. A front insertion shifts physical
 * indices, but leaves every matched page in the same relative order. */
function monotoneLinks(links: Link[]) {
  const sorted = [...links].sort((a, b) => a.before - b.before),
    tails: number[] = [],
    back = Array<number>(sorted.length).fill(-1);
  for (const [i, entry] of sorted.entries()) {
    let lo = 0,
      hi = tails.length;
    while (lo < hi) {
      const m = (lo + hi) >> 1;
      if (sorted[tails[m]].after < entry.after) lo = m + 1;
      else hi = m;
    }
    if (lo) back[i] = tails[lo - 1];
    tails[lo] = i;
  }
  const keep: number[] = [];
  for (let i = tails.at(-1) ?? -1; i >= 0; i = back[i]) keep.push(sorted[i].before);
  return new Set(keep);
}
export function compareArtworkManifests(
  a: ArtworkManifest,
  b: ArtworkManifest,
  input: unknown = {}
): ArtworkDiff {
  const config = options.parse(input),
    left = new Map(a.pages.map((p) => [p.number, p])),
    right = new Map(b.pages.map((p) => [p.number, p])),
    links: Link[] = [];
  function pair(before: number, after: number, reason: Reason) {
    if (!left.has(before) || !right.has(after))
      throw new Error("Page alignment contains an out-of-range or repeated page");
    left.delete(before);
    right.delete(after);
    links.push({ before, after, reason });
  }
  for (const hint of config.pairs) pair(hint.before, hint.after, "operator");
  function matchBy(key: (p: PageSignature) => string | null, reason: Reason, duplicate: boolean) {
    const prev = groupBy([...left.values()], key),
      curr = groupBy([...right.values()], key);
    for (const [k, prior] of prev) {
      const next = curr.get(k);
      if (!next) continue;
      // Match identical repeated pages in occurrence order. Never infer a
      // partial label or content match when more than one candidate exists.
      if (!duplicate && (prior.length !== 1 || next.length !== 1)) continue;
      for (let i = 0; i < Math.min(prior.length, next.length); i++)
        pair(prior[i].number, next[i].number, reason);
    }
  }
  matchBy((p) => (!p.issue ? p.artwork : null), "artwork", true);
  matchBy((p) => (p.explicitLabel ? p.label : null), "label", false);
  matchBy((p) => (!p.issue ? p.content : null), "content", false);
  if (config.inferPositions) {
    const stable = monotoneLinks(links);
    const anchors = [
      { before: 0, after: 0 },
      ...links.filter((k) => stable.has(k.before)).sort((x, y) => x.before - y.before),
      { before: a.pages.length + 1, after: b.pages.length + 1 },
    ];
    for (let i = 1; i < anchors.length; i++) {
      const start = anchors[i - 1],
        end = anchors[i];
      if (end.before - start.before !== end.after - start.after) continue;
      for (let offset = 1; offset < end.before - start.before; offset++) {
        const before = start.before + offset,
          after = start.after + offset;
        if (left.has(before) && right.has(after)) pair(before, after, "anchored-position");
      }
    }
  }
  const stable = monotoneLinks(links);
  const matches = links
    .sort((x, y) => x.after - y.after)
    .map((l): PageMatch => {
      const old = a.pages[l.before - 1],
        current = b.pages[l.after - 1];
      return {
        ...l,
        previousLabel: old.label,
        currentLabel: current.label,
        labelChanged: old.label !== current.label,
        changed: pieces.filter((k) => old[k] !== current[k]),
        incomplete: !!(old.issue || current.issue),
        moved: !stable.has(l.before),
      };
    });
  const changedDocumentDependencies: string[] = [];
  if (a.outputIntents !== b.outputIntents) changedDocumentDependencies.push("output intents");
  if (a.layers !== b.layers) changedDocumentDependencies.push("optional content");
  const physicalChanges = Array.from(
    { length: Math.max(a.pages.length, b.pages.length) },
    (_, i) => i + 1
  ).filter((n) => {
    const old = a.pages[n - 1],
      current = b.pages[n - 1];
    return (
      !!changedDocumentDependencies.length ||
      !old ||
      !current ||
      !!old.issue ||
      !!current.issue ||
      old.artwork !== current.artwork
    );
  });
  return {
    before: a.source,
    after: b.source,
    matches,
    added: [...right.keys()],
    removed: [...left.keys()],
    physicalChanges,
    changedDocumentDependencies,
    issues: [
      ...a.warnings.map((message) => ({ revision: "before" as const, message })),
      ...b.warnings.map((message) => ({ revision: "after" as const, message })),
      ...a.pages
        .filter((p) => p.issue)
        .map((p) => ({
          revision: "before" as const,
          message: "Page " + p.number + ": " + p.issue,
        })),
      ...b.pages
        .filter((p) => p.issue)
        .map((p) => ({ revision: "after" as const, message: "Page " + p.number + ": " + p.issue })),
    ],
  };
}
export async function compareArtwork(before: Uint8Array, after: Uint8Array, config: unknown = {}) {
  const old = await artworkManifest(before),
    current = await artworkManifest(after);
  return compareArtworkManifests(old, current, config);
}
