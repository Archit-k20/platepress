import { expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { planJob } from "../src/plan.js";
import {
  estimateCost,
  quantityBreaks,
  costTimecards,
  allocateGangCosts,
  prepareQuote,
  quoteDesk,
  costVariance,
  costStockIssues,
} from "../src/estimating/index.js";
import { apportion, ratio } from "../src/estimating/math.js";
import { sellingPrice } from "../src/estimating/calculate.js";

it("preserves the target margin after rounding sales commission on a small order", () => {
  const p = sellingPrice(1, {
    targetMarginBps: 3000,
    commissionBps: 4000,
    discountBps: 0,
    minimumNet: 0,
    roundListTo: 1,
  });
  expect(p.marginBps).toBeGreaterThanOrEqual(3000);
  expect(p.contribution).toBe(p.net - 1 - p.commission);
});
const json = (file: string) =>
  JSON.parse(readFileSync(new URL("../examples/" + file, import.meta.url), "utf8"));
const plan = planJob(json("fold-check/job.json")),
  card = () => json("costing/rates.json");
const at = (day: number) => "2026-04-" + String(day).padStart(2, "0") + "T08:00:00Z";
const terms = {
  id: "Q1",
  customer: "bookshop",
  revision: 1,
  issued: at(1),
  expires: at(8),
  description: "Spring booklet",
  depositBps: 3500,
  quantities: [100, 200],
};
it("works backwards from shipped books through binding and each physical press side", () => {
  const q = estimateCost(plan, card(), 100);
  expect(q.finishing[0]).toMatchObject({ inputBooks: 113, requiredBooks: 100, lossBooks: 13 });
  expect(q.forms[0]).toMatchObject({
    required: 113,
    backImpressions: 122,
    frontImpressions: 129,
    backWaste: 9,
    frontWaste: 7,
  });
  expect(q.charges.find((l) => l.category === "material")).toMatchObject({
    units: 387,
    amount: 2322,
  });
  expect(q.price.net - q.price.commission - q.cost).toBe(q.price.contribution);
  expect(q.price.marginBps).toBeGreaterThanOrEqual(2499);
  expect(q.price.list % 25).toBe(0);
});
it("pools pack rounding across forms and includes the cost of additional deliverable quantity", () => {
  const c = card();
  c.stocks[0].charge = "whole-packs";
  expect(estimateCost(plan, c, 100).totals.material).toBe(3000);
  const breaks = quantityBreaks(plan, c, [200, 100]);
  expect(breaks.map((b) => b.additionalCopies)).toEqual([100, 100]);
  expect(breaks[1].additionalCost + breaks[0].cost).toBe(breaks[1].cost);
  expect(() => quantityBreaks(plan, c, [10, 10])).toThrow(/Repeated/);
});
it("conserves minor units when apportioning ties regardless of input order", () => {
  expect(
    apportion(2, [
      { id: "C", weight: 1 },
      { id: "B", weight: 1 },
      { id: "A", weight: 1 },
    ])
  ).toEqual([
    { id: "C", value: 0 },
    { id: "B", value: 1 },
    { id: "A", value: 1 },
  ]);
  expect(ratio(Number.MAX_SAFE_INTEGER, 2, 2)).toBe(Number.MAX_SAFE_INTEGER);
  const pool = allocateGangCosts({
    run: "G",
    currency: "USD",
    forms: [
      { job: "book", form: "f", good: 80, impressions: 100, areaPerImpression: 2 },
      { job: "leaflet", form: "f", good: 60, impressions: 100, areaPerImpression: 1 },
    ],
    charges: [
      { id: "parent", amount: 100, basis: "printed-area" },
      { id: "spot", amount: 25, basis: "equal-job", jobs: ["book"] },
    ],
  });
  expect(pool.jobs.map((j) => j.amount)).toEqual([92, 33]);
});
const clock = (id: string, order: string, from: string, to: string) => ({
  id,
  order,
  stage: "press",
  machine: "A",
  crew: ["Ada"],
  from,
  to,
});
const timeBook = () => ({
  currency: "USD",
  employees: [
    {
      id: "Ada",
      hour: 6000,
      dailyAfter: 60,
      dailyPayBps: 15000,
      weeklyAfter: 90,
      weeklyPayBps: 20000,
    },
  ],
  machines: [{ id: "A", hour: 1200 }],
  tickets: [
    clock("2", "b", "2026-04-07T08:00Z", "2026-04-07T08:40Z"),
    {
      ...clock("1", "a", "2026-04-06T08:00Z", "2026-04-06T09:40Z"),
      breaks: [{ from: "2026-04-06T08:10Z", to: "2026-04-06T08:30Z" }],
    },
  ],
});
it("assigns overtime across jobs, removes meal breaks and uses the higher applicable premium", () => {
  const r = costTimecards(timeBook());
