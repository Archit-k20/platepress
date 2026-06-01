import { expect, it } from "vitest";
import { planJob, recoverRevision, type Plan } from "../src/index.js";
import { job } from "./jobs.js";

function inventory(plan: Plan, rows: number[][]) {
  return {
    fingerprint: plan.fingerprint,
    copies: 10,
    events: rows.flatMap(([finished, fronts], i) => {
      const sheet = plan.sheets[i].id;
      return [
        {
          id: sheet + "-a",
          sheet,
          activity: { action: "front", good: finished + fronts, waste: 1 },
        },
        { id: sheet + "-b", sheet, activity: { action: "back", good: finished, waste: 0 } },
      ];
    }),
  };
}
it("retains usable fronts when a correction changes only a back panel", () => {
  const j = job(5);
  j.sections[0].ranges = [{ first: 1, last: 4 }];
  const old = planJob(j);
  j.sections[0].ranges = [
    { first: 1, last: 1 },
    { first: 5, last: 5 },
    { first: 3, last: 4 },
  ];
  const current = planJob(j);
  const r = recoverRevision(old, current, inventory(old, [[8, 6]]), 10);
  expect(r.transfers).toEqual([
    { from: "S001-01", to: "S001-01", quantity: 6, action: "print-back" },
  ]);
  expect(r.printBothFaces).toEqual([{ sheet: "S001-01", quantity: 4 }]);
  expect(r.surplus).toEqual([{ sheet: "S001-01", finished: 8, awaitingBack: 0 }]);
});
it("reserves same-address finished stacks before pooling copies and uses fronts last", () => {
  const j = job(4, 1);
  const sec = j.sections[0];
  j.sections = [sec, { ...sec, id: "again" }];
  const p = planJob(j);
  const r = recoverRevision(
    p,
    p,
    inventory(p, [
      [1, 3],
      [7, 4],
    ]),
    5
  );
  expect(r.transfers).toEqual([
    { from: "S001-01", to: "S001-01", quantity: 1, action: "reuse-finished" },
    { from: "S002-01", to: "S002-01", quantity: 5, action: "reuse-finished" },
    { from: "S002-01", to: "S001-01", quantity: 2, action: "reuse-finished" },
    { from: "S001-01", to: "S001-01", quantity: 2, action: "print-back" },
  ]);
  expect(r.printBothFaces).toEqual([]);
  expect(r.surplus).toEqual([
    { sheet: "S001-01", finished: 0, awaitingBack: 1 },
    { sheet: "S002-01", finished: 0, awaitingBack: 4 },
  ]);
});
it("keeps stock grades distinct for both finished and partly printed lots", () => {
  const j = job(4);
  const before = planJob(j);
  j.stocks[0].id = "silk";
  j.sections[0].stock = "silk";
  const r = recoverRevision(before, planJob(j), inventory(before, [[5, 5]]), 4);
  expect(r.transfers).toEqual([]);
  expect(r.printBothFaces).toEqual([{ sheet: "S001-01", quantity: 4 }]);
  expect(r.surplus).toEqual([{ sheet: "S001-01", finished: 5, awaitingBack: 5 }]);
});
it("requires a ledger pinned to the old revision and a positive target", () => {
  const j = job(8);
  const before = planJob(j);
  const after = planJob({ ...j, back: "rotate-180" });
  expect(() => recoverRevision(before, after, inventory(after, []), 1)).toThrow(/revision/);
  expect(() => recoverRevision(before, after, inventory(before, []), 0)).toThrow();
});
