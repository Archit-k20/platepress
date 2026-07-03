import type { Job } from "./job.js";
import type { Gathering } from "./types.js";

// The two sides of a leaf travel together, including across section boundaries.
export function gather(job: Job): Gathering[] {
  const stocks = new Map(job.stocks.map((s) => [s.id, s]));
  const groups: Gathering[] = [];
  let group: Gathering | undefined;
  for (const section of job.sections) {
    if (!group || section.newSignature || group.stock.id !== section.stock) {
      group = { stock: stocks.get(section.stock)!, pages: [], forbiddenCuts: new Set() };
      groups.push(group);
    }
    const pages = group.pages;
    const nextSide = pages.length % 2 === 0 ? "recto" : "verso";
    if (section.start !== "flow" && nextSide !== section.start) {
      pages.push({ kind: "blank", reason: "section-start" });
    }
    const first = pages.length;
    let ordinal = 0;
    for (const { first: from, last: to } of section.ranges) {
      const step = from <= to ? 1 : -1;
      for (let page = from; ; page += step) {
        pages.push({
          kind: "content",
          source: section.source,
          page,
          section: section.id,
          ordinal: ++ordinal,
        });
        if (page === to) break;
      }
    }
    if (section.keepTogether) {
      for (let cut = first + 1; cut < pages.length; cut++) {
        if (cut % 2 === 0) group.forbiddenCuts.add(cut);
      }
    }
  }
  for (const { pages } of groups) {
    if (pages.length % 2) pages.push({ kind: "blank", reason: "leaf-end" });
  }
  return groups;
}

interface Cost {
  signatures: number;
  sheets: number;
  squared: number;
  next: number;
}

// Optimize all suffixes. A greedy split can strand a protected span or
// introduce two unnecessary blanks at each of several boundaries.
export function partition(group: Gathering, distribution: Job["distribution"]): number[] {
  const leaves = group.pages.length / 2;
  const maxLeaves = group.stock.maxSheets * 2;
  const best: (Cost | undefined)[] = new Array(leaves + 1);
  best[leaves] = { signatures: 0, sheets: 0, squared: 0, next: leaves };
  for (let start = leaves - 1; start >= 0; start--) {
    if (group.forbiddenCuts.has(start * 2)) continue;
    let optimum: Cost | undefined;
    for (let end = Math.min(start + maxLeaves, leaves); end > start; end--) {
      const suffix = best[end];
      if (!suffix) continue;
      const size = Math.ceil((end - start) / 2);
      const signatures = 1 + suffix.signatures;
      const sheets = size + suffix.sheets;
      const squared = size * size + suffix.squared;
      if (
        !optimum ||
        signatures < optimum.signatures ||
        (signatures === optimum.signatures &&
          (sheets < optimum.sheets ||
            (sheets === optimum.sheets && distribution === "balance" && squared < optimum.squared)))
      ) {
        optimum = { signatures, sheets, squared, next: end };
      }
    }
    best[start] = optimum;
  }
  if (!best[0]) {
    throw new Error(
      "Keep-together sections cannot fit an intact leaf sequence on stock " + group.stock.id
    );
  }
  const ends: number[] = [];
  for (let start = 0; start < leaves;) {
    start = best[start]!.next;
    ends.push(start * 2);
  }
  return ends;
}
