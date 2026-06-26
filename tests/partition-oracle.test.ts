import { expect, it } from "vitest";
import { planJob } from "../src/index.js";
import { job } from "./jobs.js";

// Enumerate all allowable partitions for small jobs. This oracle reasons in
// complete leaves and finish sizes independently of the production optimizer.
function enumerate(remaining: number, limit: number, cuts: number[], start = 0): number[][] {
  if (!remaining) return [[]];
  const results: number[][] = [];
  for (let take = 1; take <= Math.min(limit, remaining); take++) {
    if (cuts.includes(start + take)) continue;
    for (const tail of enumerate(remaining - take, limit, cuts, start + take))
      results.push([take, ...tail]);
  }
  return results;
}
it("chooses the least-waste feasible grouping before balancing protected signatures", () => {
  for (let leaves = 3; leaves <= 9; leaves++) {
    for (let protectedStart = 0; protectedStart < leaves - 1; protectedStart++) {
      for (const mode of ["balance", "fill"] as const) {
        const j = job(leaves * 2, 2);
        j.distribution = mode;
        const base = j.sections[0];
        j.sections = [];
        if (protectedStart)
          j.sections.push({
            ...base,
            id: "before",
            ranges: [{ first: 1, last: protectedStart * 2 }],
          });
        j.sections.push({
          ...base,
          id: "insert",
          keepTogether: true,
          ranges: [{ first: protectedStart * 2 + 1, last: protectedStart * 2 + 4 }],
        });
        if (protectedStart + 2 < leaves)
          j.sections.push({
            ...base,
