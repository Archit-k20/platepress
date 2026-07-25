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
