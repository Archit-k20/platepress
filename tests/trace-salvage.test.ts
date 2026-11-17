import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { planJob } from "../src/plan.js";
import { productionTrace, salvageStacks } from "../src/trace/index.js";
import type { ProductionTrace, Batch } from "../src/trace/index.js";

const input = (s: string) =>
  JSON.parse(readFileSync(new URL("../examples/" + s, import.meta.url), "utf8"));
const j = input("fold-check/job.json"),
  p = planJob(j);
const trace = () => productionTrace(p, input("trace/ledger.json"), input("trace/traveler.json"));
const finished = {
  oldCover: "spring",
  newCover: "spring",
  oldBinding: "stitch",
  newBinding: "stitch",
};
function cartons(sizes: number[]): ProductionTrace {
  const t = trace(),
    b = t.batches.find((b) => b.stage === "package")!;
  return {
    ...t,
    batches: sizes.map((quantity, i) => ({
      ...b,
      id: "carton-" + i,
      tag: "tag-" + i,
      available: quantity,
      produced: quantity,
      shippedTo: null,
      delivery: null,
    })),
  };
}
it("finds the largest reusable whole-carton quantity against a subset oracle", () => {
  const sizes = [6, 4, 4, 3, 2],
    t = cartons(sizes);
  const sums = new Set([0]);
  for (const n of sizes) for (const prev of [...sums]) sums.add(prev + n);
  for (let copies = 1; copies <= 24; copies++) {
    const r = salvageStacks(p, p, t, { copies, finished, cartons: "whole" });
    const best = Math.max(...[...sums].filter((n) => n <= copies));
    expect(r.bind).toBe(copies - best);
    expect(new Set(r.picks.map((x) => x.batch)).size).toBe(r.picks.length);
    for (const pick of r.picks)
      expect(pick.quantity).toBe(t.batches.find((b) => b.id === pick.batch)?.produced);
  }
});
it("requires matching cover and binding evidence before releasing a finished book", () => {
  const t = trace();
  expect(salvageStacks(p, p, t, { copies: 5, finished })).toMatchObject({
    bind: 2,
    picks: [{ action: "use-book", quantity: 3 }],
  });
  const changed = salvageStacks(p, p, t, {
    copies: 5,
    finished: { ...finished, newBinding: "perfect" },
  });
  expect(changed.bind).toBe(5);
  expect(changed.picks).toEqual([]);
});
it("carries intact gatherings before loose forms, honors held bins and preserves outstanding back work", () => {
  const p2 = planJob({ ...j, stocks: [{ ...j.stocks[0], maxSheets: 1 }] }),
    sig = p2.signatures[0],
    form = p2.sheets[1];
  const t = trace(),
    base = t.batches[0];
  const stack = (
    id: string,
    stage: Batch["stage"],
    part: string,
    available: number,
    extra = {}
  ) => ({ ...base, id, stage, part, produced: available, available, ...extra });
  const state = {
    ...t,
    fingerprint: p2.fingerprint,
    batches: [
      stack("nested", "signature", String(sig.number), 4),
      stack("loose", "duplex", form.id, 2),
      stack("awaiting", "front", form.id, 3),
      stack("damage", "duplex", p2.sheets[2].id, 8, { held: true }),
      stack("other", "front", p2.sheets[2].id, 2, { bin: "elsewhere" }),
    ],
  };
  const r = salvageStacks(p2, p2, state, { copies: 5, bins: [base.bin] });
  expect(r.picks.map((p) => [p.batch, p.action, p.quantity])).toEqual([
    ["nested", "use-signature", 4],
    ["loose", "use-duplex", 2],
    ["awaiting", "back-only", 3],
  ]);
  expect(r.printBoth.map((f) => f.quantity)).toEqual([1, 5]);
  expect(r.held[0].batch).toBe("damage");
});
it("can split sealed stock only when the recovery instructions explicitly permit opening it", () => {
  const t = cartons([12]);
  const r = salvageStacks(p, p, t, { copies: 8, finished, cartons: "open" });
  expect(r.picks[0]).toMatchObject({ action: "open-carton", quantity: 8 });
  expect(r.remaining[0].quantity).toBe(4);
  expect(salvageStacks(p, p, t, { copies: 8, finished, cartons: "whole" }).picks).toHaveLength(0);
});
