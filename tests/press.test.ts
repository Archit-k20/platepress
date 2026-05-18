import { expect, it } from "vitest";
import { planJob, estimateRun, reconcileRun } from "../src/index.js";
import { job } from "./jobs.js";

const plan = planJob(job(8));
const sheet = "S001-01";
const front = { action: "front", good: 13, waste: 2 };
const back = { action: "back", good: 10, waste: 1 };
function event(id: string, activity: unknown, idSheet = sheet) {
  return { id, sheet: idSheet, activity };
}
function reconcile(events: unknown[]) {
  return reconcileRun(plan, { copies: 10, fingerprint: plan.fingerprint, events });
}
it("rounds variable waste for each form, then buys whole stock packs across forms", () => {
  expect(
    estimateRun(plan, {
      copies: 9,
      stocks: [{ id: "uncoated", onHand: 20, packSize: 5, setup: 1, spoilageBps: 1000 }],
    }).stocks
  ).toEqual([
    {
      stock: "uncoated",
      forms: 2,
      net: 18,
      setup: 2,
      spoilage: 2,
      required: 22,
      shortfall: 2,
      buyPacks: 1,
      remaining: 3,
    },
  ]);
  expect(
    estimateRun(plan, {
      copies: 1,
      stocks: [{ id: "uncoated", onHand: 0, packSize: 4, spoilageBps: 1 }],
    }).stocks[0]
  ).toMatchObject({ required: 4, buyPacks: 1, remaining: 0 });
});
it("uses only stock and setup for the selected reprint forms", () => {
  const spec = {
    copies: 20,
    stocks: [{ id: "uncoated", onHand: 21, packSize: 100, setup: 1 }],
    selection: { fingerprint: plan.fingerprint, sheets: [sheet] },
  };
  expect(estimateRun(plan, spec).stocks[0]).toMatchObject({
    forms: 1,
    required: 21,
    buyPacks: 0,
    remaining: 0,
  });
  expect(() => estimateRun(plan, { ...spec, stocks: [] })).toThrow(/Missing inventory/);
  expect(() => estimateRun(plan, { ...spec, stocks: [...spec.stocks, ...spec.stocks] })).toThrow(
    /Duplicate/
  );
});
it("keeps separate front-ready and finished stock and collates to the bottleneck", () => {
  const result = reconcile([
    event("pull", front),
    event("turn", back),
    event("qc", { action: "discard", stage: "finished", count: 2 }),
    event("pull2", { action: "front", good: 11, waste: 0 }, "S001-02"),
    event("turn2", { action: "back", good: 11, waste: 0 }, "S001-02"),
  ]);
  expect(result.collatable).toBe(8);
  expect(result.sheets[0]).toMatchObject({
    issued: 15,
    awaitingBack: 2,
    finished: 8,
    waste: 5,
    missingFinished: 2,
    newFrontsNeeded: 0,
  });
  expect(result.sheets.every((s) => s.issued === s.awaitingBack + s.finished + s.waste)).toBe(true);
});
it("replays identical event IDs once and rejects conflicting replays", () => {
  const pull = event("p", front);
  expect(reconcile([pull, event("b", back), pull])).toEqual(reconcile([pull, event("b", back)]));
  expect(() => reconcile([pull, event("p", front, "S001-02")])).toThrow(/Conflicting replay/);
  expect(() => reconcile([pull, event("p", { ...front, good: 12 })])).toThrow(/Conflicting replay/);
});
it("rejects an impossible operation at its position in the log", () => {
  expect(() => reconcile([event("b", back), event("p", front)])).toThrow(/Insufficient/);
  expect(() =>
    reconcile([event("p", front), event("d", { action: "discard", stage: "finished", count: 1 })])
  ).toThrow(/Discard exceeds/);
  expect(() =>
    reconcile([event("p", front), event("d", { action: "discard", stage: "front", count: 14 })])
  ).toThrow(/Discard exceeds/);
  expect(() => reconcile([event("x", front, "unknown")])).toThrow(/Unknown press log sheet/);
  expect(() => reconcileRun(plan, { copies: 1, events: [], fingerprint: "old" })).toThrow(
    /revision/
  );
});
it("keeps unfinished work distinct from waste and caps deliverable copies at the order", () => {
  const events = plan.sheets.flatMap((s) => [
    event("f" + s.id, front, s.id),
    event("b" + s.id, { action: "back", good: 13, waste: 0 }, s.id),
  ]);
  expect(reconcile(events)).toMatchObject({ collatable: 13, deliverable: 10 });
  const lost = reconcile([
    event("f", front),
    event("d", { action: "discard", stage: "front", count: 4 }),
  ]);
  expect(lost.sheets[0]).toMatchObject({ newFrontsNeeded: 1, awaitingBack: 9, waste: 6 });
});
