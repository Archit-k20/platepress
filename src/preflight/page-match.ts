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
