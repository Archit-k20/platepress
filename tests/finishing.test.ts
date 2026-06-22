import { expect, it } from "vitest";
import { planJob, reconcileRun, recoverRevision } from "../src/index.js";
import { job } from "./jobs.js";

const plan = planJob(job(12));
const returns = plan.sheets.flatMap((s, i) => [
  { id: s.id + "-F", sheet: s.id, activity: { action: "front", good: 10 + i, waste: 1 } },
  { id: s.id + "-B", sheet: s.id, activity: { action: "back", good: 10 + i, waste: 0 } },
]);
const bind = { id: "bind-1", activity: { action: "bind", count: 8 } };
const ship = { id: "ship-1", activity: { action: "ship", count: 6 } };
const reject = { id: "reject-1", activity: { action: "reject-bound", count: 1 } };
const log = (events: unknown[]) => ({ fingerprint: plan.fingerprint, copies: 12, events });

it("consumes one of every form when binding and accounts separately for shipped and rejected books", () => {
  const report = reconcileRun(plan, log([...returns, bind, ship, reject]));
  expect(report).toMatchObject({
    collatable: 2,
    boundOnHand: 1,
    shipped: 6,
    rejectedBooks: 1,
    deliverable: 3,
  });
  expect(report.sheets.map((s) => s.finished)).toEqual([2, 3, 4]);
  expect(report.sheets.map((s) => s.missingFinished)).toEqual([3, 2, 1]);
  for (const row of report.sheets)
    expect(row.issued).toBe(row.finished + row.awaitingBack + row.waste + row.incorporated);
});
it("rejects a bind that only becomes feasible later and tracks the moving bottleneck", () => {
  expect(() =>
    reconcileRun(plan, log([...returns.slice(0, 4), bind, ...returns.slice(4)]))
  ).toThrow(/Incomplete gatherings/);
  const discard = {
    id: "inspection",
    sheet: plan.sheets[2].id,
    activity: { action: "discard", stage: "finished", count: 3 },
  };
  const report = reconcileRun(plan, log([...returns, bind, discard]));
  expect(report.collatable).toBe(1);
  expect(() =>
    reconcileRun(
      plan,
      log([...returns, bind, discard, { id: "bind-2", activity: { action: "bind", count: 2 } }])
    )
  ).toThrow(/Incomplete gatherings/);
});
it("treats book-level retries as idempotent and sharing a sheet-event ID as a conflict", () => {
  expect(reconcileRun(plan, log([...returns, bind, bind, ship, ship]))).toEqual(
    reconcileRun(plan, log([...returns, bind, ship]))
  );
  expect(() => reconcileRun(plan, log([...returns, { ...bind, id: returns[0].id }]))).toThrow(
    /Conflicting replay/
  );
});
it("rejects shipping or discarding stock that has already been consumed", () => {
  expect(() =>
    reconcileRun(
      plan,
      log([...returns, bind, ship, { id: "ship-2", activity: { action: "ship", count: 3 } }])
    )
  ).toThrow(/Insufficient bound books/);
  expect(() =>
    reconcileRun(
      plan,
      log([
        ...returns,
        bind,
        {
          id: "withdraw",
          sheet: plan.sheets[0].id,
          activity: { action: "discard", stage: "finished", count: 3 },
        },
      ])
    )
  ).toThrow(/Discard exceeds/);
});
it("excludes bound stock from a recovery plan even if it has not shipped", () => {
  const recovery = recoverRevision(plan, plan, log([...returns, bind]), 5);
  expect(recovery.transfers.map((t) => t.quantity)).toEqual([2, 3, 4]);
  expect(recovery.printBothFaces.map((t) => t.quantity)).toEqual([3, 2, 1]);
});
