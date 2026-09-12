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
