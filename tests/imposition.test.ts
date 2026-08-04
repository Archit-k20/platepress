import { describe, expect, it } from "vitest";
import { planJob, parseJob } from "../src/index.js";
import { job, number, pair } from "./jobs.js";

describe("duplex sheet layouts", () => {
  it("matches an independently folded twelve-page dummy, outside to inside", () => {
    const plan = planJob(job());
    expect(plan.sheets.map((s) => [pair(s.front), pair(s.back)])).toEqual([
      [
        [12, 1],
        [2, 11],
      ],
      [
        [10, 3],
        [4, 9],
      ],
      [
        [8, 5],
        [6, 7],
      ],
    ]);
    expect(plan.signatures[0]).toMatchObject({
      firstFolio: 1,
      pages: 12,
      sheetIds: ["S001-01", "S001-02", "S001-03"],
    });
  });
  it.each([
    ["left", "upright", [4, 1], [2, 3], 0],
    ["left", "rotate-180", [4, 1], [3, 2], 180],
    ["right", "upright", [1, 4], [3, 2], 0],
    ["right", "rotate-180", [1, 4], [2, 3], 180],
  ] as const)("handles %s binding with %s backs", (binding, back, recto, verso, rotation) => {
    const s = planJob({ ...job(4), binding, back }).sheets[0];
    expect(pair(s.front)).toEqual(recto);
    expect(pair(s.back)).toEqual(verso);
    expect(s.back.map((p) => p.rotation)).toEqual([rotation, rotation]);
  });
  it("applies physical creep toward the fold and resets it at the next gathering", () => {
    const plan = planJob(job(16, 2));
    expect(plan.sheets.map((s) => s.back.map((p) => p.shiftX || 0))).toEqual([
      [0, 0],
      [120, -120],
      [0, 0],
      [120, -120],
    ]);
    expect(plan.sheets[1].front.map((p) => [p.x, p.y])).toEqual([
      [5000, 4000],
      [105000, 4000],
    ]);
  });
  it("rejects excessive creep only if the planned depth actually needs it", () => {
    const j = job(44, 12);
    j.stocks[0].creepPerSheet = 10_000;
    expect(() => planJob(j)).toThrow(/Creep/);
    j.sections[0].ranges[0].last = 40;
    expect(planJob(j).sheets).toHaveLength(10);
  });
  it("blocks output when the stock cannot fit the panels", () => {
    const j = job();
    j.stocks[0].width = 199999;
    expect(() => planJob(j)).toThrow(/do not fit/);
  });
});

describe("signature planning", () => {
  it("balances on sheet counts after minimizing signatures and waste", () => {
    const j = job(20, 4);
    expect(planJob(j).signatures.map((s) => s.pages)).toEqual([12, 8]);
    expect(planJob({ ...j, distribution: "fill" }).signatures.map((s) => s.pages)).toEqual([16, 4]);
  });
  it("protects a section sharing the last leaf of the preceding one", () => {
    const j = job(16, 2);
    const base = j.sections[0];
    j.sections = [
      { ...base, id: "opening", ranges: [{ first: 1, last: 5 }] },
      { ...base, id: "plate", keepTogether: true, ranges: [{ first: 6, last: 10 }] },
      { ...base, id: "notes", ranges: [{ first: 11, last: 16 }] },
    ];
    const p = planJob(j);
    const signatures = p.sheets
      .filter((s) =>
        [...s.front, ...s.back].some(
          (panel) => panel.page.kind === "content" && panel.page.section === "plate"
        )
      )
      .map((s) => s.signature);
