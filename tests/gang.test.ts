import { readFile } from "node:fs/promises";
import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { planJob, planGang, renderGang } from "../src/index.js";
import { job } from "./jobs.js";

const j = job(12);
j.trim = { width: 30, height: 40 };
j.stocks[0] = { ...j.stocks[0], width: 60, height: 40, creepPerSheet: 0 };
const plan = planJob(j);
const press = {
  stock: "uncoated",
  width: 130,
  height: 110,
  margins: { left: 5, right: 5, bottom: 3, top: 7 },
  gap: 0,
  flip: "side-turn",
  order: "cut-stack",
  copies: 4,
};
describe("guillotine strip layouts", () => {
  it("mixes orientations when neither uniform grid achieves maximum yield", () => {
    const result = planGang(plan, press);
    expect(result.capacity).toBe(5);
    expect(result.strips).toEqual([
      {
        bottom: 3,
        top: 43,
        cuts: [
          { left: 5, right: 65 },
          { left: 65, right: 125 },
        ],
      },
      {
        bottom: 43,
        top: 103,
        cuts: [
          { left: 5, right: 45 },
          { left: 45, right: 85 },
          { left: 85, right: 125 },
        ],
      },
    ]);
    expect(result.emptySlots).toBe(3);
    expect(planGang(plan, { ...press, orientations: "upright" }).capacity).toBe(4);
    expect(planGang(plan, { ...press, orientations: "quarter" }).capacity).toBe(3);
  });
  it("deducts gaps only between slots and strips and re-centers inside the usable area", () => {
    const result = planGang(plan, { ...press, width: 132, height: 111, gap: 1 });
    expect(result.capacity).toBe(5);
    expect(result.strips[0].cuts).toEqual([
      { left: 5.5, right: 65.5 },
      { left: 66.5, right: 126.5 },
    ]);
    expect(result.strips[1].bottom - result.strips[0].top).toBe(1);
  });
  it("prefers upright placement for equal-capacity candidates", () => {
    const result = planGang(plan, { ...press, width: 70, height: 70 });
    expect(result.capacity).toBe(1);
    expect(result.parents[0].front[0].rotation).toBe(0);
  });
  it("delivers form-major copy order after cutting and stacking uneven piles", () => {
    const result = planGang(plan, press);
    const stack = result.parents
      .flatMap((p) => p.front.map((tile) => ({ tile, parent: p.number })))
      .sort((a, b) => a.tile.slot - b.tile.slot || a.parent - b.parent);
    expect(stack.map(({ tile }) => [tile.sheet, tile.copy])).toEqual(
      plan.sheets.flatMap((s) => [1, 2, 3, 4].map((n) => [s.id, n]))
    );
    const across = planGang(plan, { ...press, order: "across" });
    expect(across.parents.flatMap((p) => p.front).map((t) => [t.sheet, t.copy])).toEqual(
      stack.map(({ tile }) => [tile.sheet, tile.copy])
    );
    expect(across.parents[0].front).not.toEqual(result.parents[0].front);
  });
  it.each(["side-turn", "end-turn"])(
    "backs up every occupied slot through the physical %s",
    (flip) => {
      const spec = { ...press, width: 137, flip };
      const result = planGang(plan, spec);
      for (const parent of result.parents) {
        expect(parent.back.length).toBe(parent.front.length);
        for (const [i, back] of parent.back.entries()) {
          const front = parent.front[i];
          expect([back.sheet, back.copy, back.slot]).toEqual([front.sheet, front.copy, front.slot]);
          if (flip === "side-turn") {
            expect(back.x + front.x + front.width).toBe(spec.width);
            expect(back.y).toBe(front.y);
            expect((back.rotation + front.rotation) % 360).toBe(0);
          } else {
            expect(back.y + front.y + front.height).toBe(spec.height);
            expect(back.x).toBe(front.x);
            expect((front.rotation + back.rotation) % 360).toBe(180);
          }
        }
      }
    }
  );
  it("checks stock, revision, usable dimensions and run limits", () => {
    for (const spec of [
      { ...press, stock: "unknown" },
      { ...press, height: 5 },
      { ...press, width: 40 },
      { ...press, copies: 100000 },
      { ...press, selection: { fingerprint: "old", sheets: ["S001-01"] } },
    ])
      expect(() => planGang(plan, spec)).toThrow();
    const selected = planGang(plan, {
      ...press,
      selection: { fingerprint: plan.fingerprint, sheets: ["S001-02"] },
    });
    expect(new Set(selected.parents.flatMap((p) => p.front.map((t) => t.sheet)))).toEqual(
      new Set(["S001-02"])
    );
  });
});
it("prints both sides of every parent and retains the parent media size", async () => {
  const dir = new URL("../examples/fold-check/", import.meta.url);
  const spec = JSON.parse(await readFile(new URL("parent.json", dir), "utf8"));
  const j = JSON.parse(await readFile(new URL("job.json", dir), "utf8"));
  const result = await PDFDocument.load(
    await renderGang(j, spec, () => readFile(new URL("target.pdf", dir)))
  );
  expect(result.getPageCount()).toBe(6);
  expect(result.getPage(0).getWidth()).toBeCloseTo((450 * 72) / 25.4);
  expect(result.getPage(0).getHeight()).toBeCloseTo((320 * 72) / 25.4);
});
