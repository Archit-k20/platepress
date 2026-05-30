import { expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { planJob } from "../src/plan.js";
import {
  pressLogFromTrace,
  productionTrace,
  recallImpact,
  shipmentPedigree,
} from "../src/trace/index.js";

const json = (name: string) =>
  JSON.parse(readFileSync(new URL("../examples/" + name, import.meta.url), "utf8"));
const plan = planJob(json("fold-check/job.json")),
  ledger = () => json("trace/ledger.json"),
  journal = () => json("trace/traveler.json");
const run = () => productionTrace(plan, ledger(), journal());
it("connects physical input sheets to complete gatherings, damaged books and the delivery note", () => {
  const t = run(),
    r = pressLogFromTrace(plan, t, 15).reconciliation;
  expect(t.issues[0]).toMatchObject({ printed: 51, unprinted: 9 });
  expect(r).toMatchObject({ shipped: 10, rejectedBooks: 1, boundOnHand: 3, collatable: 0 });
  const p = shipmentPedigree(t, "SPRING-01");
  expect(p.lots).toEqual(["mill-A"]);
  expect(p).toMatchObject({ delivery: "note-16", copies: 10, destination: "bookshop" });
  const impact = recallImpact(t, { lots: ["mill-A"] });
  expect(impact.stock).toEqual([
    { batch: "bound-A", bin: "wrap", stage: "book", part: "fold-check", available: 3, held: false },
  ]);
  expect(impact.shippedCopies).toBe(10);
});
it("prevents wrong forms, unmatched assembly quantities and re-use of issued raw paper", () => {
  const j = journal();
  j.events[1].sheet = "S001-02";
  expect(() => productionTrace(plan, ledger(), j)).toThrow(/Wrong form/);
  const g = journal();
  g.events[6].picks.pop();
  expect(() => productionTrace(plan, ledger(), g)).toThrow(/Incomplete component/);
  const raw = ledger();
  raw.transactions[0].operations[2].quantity = 40;
  expect(() => productionTrace(plan, raw, journal())).toThrow(/net issued/);
});
it("can inspect the production floor before shipping and blocks a held carton", () => {
  const j = journal(),
    t = productionTrace(plan, ledger(), j, "2026-02-18T08:20:00Z");
  expect(t.batches.at(-1)).toMatchObject({ stage: "signature", available: 14 });
  const before = j.events.pop();
  j.events.push(
    {
      id: "inspect",
      kind: "inspect",
      at: before.at,
      batch: "carton-A",
      decision: "hold",
      reason: "damaged corner",
    },
    before
  );
  expect(() => productionTrace(plan, ledger(), j)).toThrow(/not available/);
});
it("maintains quantity through splits and reports recall exposure after stack mixing", () => {
  const j = journal(),
    t = j.events[0].at;
  j.events.splice(1, 0, {
    kind: "transfer",
    id: "split",
    at: t,
    bin: "staging",
    picks: [{ batch: "face-1", quantity: 4 }],
  });
  j.events[2].picks = [
    { batch: "split", quantity: 4 },
    { batch: "face-1", quantity: 12 },
  ];
  const mixed = productionTrace(plan, ledger(), j);
  expect(recallImpact(mixed, { batches: ["split"] }).shippedCopies).toBe(10);
  expect(shipmentPedigree(mixed, "SPRING-01").batches.map((b) => b.id)).toContain("split");
});
it("projects signature spoilage and unbound stack discards into press reprint requirements", () => {
  const j = journal(),
    e = j.events[6],
    at = e.at;
  j.events.splice(7, 0, {
    id: "holdout",
    at,
    kind: "discard",
    reason: "bad fold",
    picks: [{ batch: e.id, quantity: 1 }],
  });
  j.events[8].picks[0].quantity = 13;
  j.events[8].good = 12;
  const r = pressLogFromTrace(plan, productionTrace(plan, ledger(), j), 15).reconciliation;
  expect(r.boundOnHand).toBe(2);
  expect(r.sheets.map((s) => s.missingFinished)).toEqual([3, 3, 3]);
});
