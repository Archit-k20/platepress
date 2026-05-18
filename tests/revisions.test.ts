import { expect, it } from "vitest";
import { binderyTicket, comparePlans, layoutProof, planJob, selectSheets } from "../src/index.js";
import { job } from "./jobs.js";

it("unions page occurrences and explicit sheet IDs in original press order", () => {
  const plan = planJob(job(16, 2));
  const selection = {
    fingerprint: plan.fingerprint,
    sheets: ["S002-02", "S001-01", "S001-01"],
    pages: [
      { section: "body", first: 8, last: 9 },
      { section: "body", first: 15, last: 16 },
    ],
  };
  expect(selectSheets(plan, selection).map((s) => s.id)).toEqual(["S001-01", "S002-01", "S002-02"]);
  expect(binderyTicket(plan, selection).gatherings).toEqual([
    {
      signature: 1,
      stock: "uncoated",
      firstFolio: 1,
      lastFolio: 8,
      nestOutsideIn: ["S001-01"],
      requiresExisting: ["S001-02"],
    },
    {
      signature: 2,
      stock: "uncoated",
      firstFolio: 9,
      lastFolio: 16,
      nestOutsideIn: ["S002-01", "S002-02"],
      requiresExisting: [],
    },
  ]);
});
it("selects the requested occurrence when a PDF page appears twice", () => {
  const j = job(8);
  j.sections[0].ranges = [
    { first: 1, last: 4 },
    { first: 1, last: 4 },
  ];
  const plan = planJob(j);
  const lookup = (n: number) =>
    selectSheets(plan, {
      fingerprint: plan.fingerprint,
      pages: [{ section: "body", first: n, last: n }],
    })[0].id;
  expect([lookup(1), lookup(5)]).toEqual(["S001-01", "S001-02"]);
});
it("invalidates stale logical requests when section names change, retaining printable sheets", () => {
  const j = job();
  const before = planJob(j);
  j.sections[0].id = "renamed";
  const after = planJob(j);
  expect(before.fingerprint).not.toBe(after.fingerprint);
  expect(comparePlans(before, after)).toMatchObject({
    changed: [],
    added: [],
    retired: [],
    reprint: null,
  });
  expect(() =>
    selectSheets(after, { fingerprint: before.fingerprint, sheets: ["S001-01"] })
  ).toThrow(/revision/);
});
it("classifies added and retired forms when a job grows or shrinks", () => {
  const j = job(12, 2);
  j.distribution = "fill";
  const long = planJob(j);
  j.sections[0].ranges[0].last = 8;
  const short = planJob(j);
  expect(comparePlans(short, long)).toMatchObject({
    added: ["S002-01"],
    changed: [],
    reprint: { sheets: ["S002-01"] },
  });
  expect(comparePlans(long, short)).toMatchObject({
    retired: ["S002-01"],
    changed: [],
    reprint: null,
  });
});
it("invalidates only the press forms that use a revised source", () => {
  const j = job(8);
  j.sources.push({ ...j.sources[0], id: "cover", sha256: "b".repeat(64) });
  j.sections.push({
    ...j.sections[0],
    id: "insert",
    source: "cover",
    newSignature: true,
    ranges: [{ first: 1, last: 4 }],
  });
  const before = planJob(j);
  j.sources[1].sha256 = "c".repeat(64);
  const after = planJob(j);
  expect(comparePlans(before, after)).toMatchObject({
    changed: ["S002-01"],
    retained: ["S001-01", "S001-02"],
  });
  expect(selectSheets(after, comparePlans(before, after).reprint)).toEqual([after.sheets[2]]);
});
it("ignores relocation of byte-identical assets and rejects cross-job revision comparisons", () => {
  const j = job();
  const before = planJob(j);
  j.sources[0].file = "art/new.pdf";
  expect(planJob(j)).toEqual(before);
  j.id = "other";
  expect(() => comparePlans(before, planJob(j))).toThrow(/same job/);
});
it("does not silently truncate malformed reprint requests", () => {
  const plan = planJob(job());
  for (const query of [
    {},
    { sheets: ["S999-01"] },
    { pages: [{ section: "body", first: 11, last: 13 }] },
    { pages: [{ section: "body", first: 2, last: 1 }] },
    { pages: [{ section: "missing", first: 1, last: 1 }] },
  ])
    expect(() => selectSheets(plan, { fingerprint: plan.fingerprint, ...query })).toThrow();
});
it("produces an orientation proof for an individual sheet", () => {
  const plan = planJob({ ...job(8), back: "rotate-180" });
  const svg = layoutProof(plan, "S001-02");
  expect(svg).toContain("body / 3 (art p3)");
  expect(svg.match(/rotate\(180\)/g)).toHaveLength(2);
  expect(() => layoutProof(plan, "unknown")).toThrow(/Unknown/);
});
