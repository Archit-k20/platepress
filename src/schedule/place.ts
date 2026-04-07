import { changeTime, type Operation, type Route, type Machine } from "./model.js";
import type { Span } from "./time.js";

export interface Portion extends Span {
  kind: "setup" | "run" | "restart";
  batches: number;
  units: number;
}
export interface Placement {
  machine: string;
  start: number;
  end: number;
  segments: Portion[];
  setupMinutes: number;
  runMinutes: number;
}
export function placeOperation(
  op: Operation,
  route: Route,
  machine: Machine,
  spans: Span[],
  earliest: number,
  previousFamily?: string
): Placement | null {
  const totalBatches = Math.ceil(op.units / route.batchUnits);
  const initial = route.setupMinutes + changeTime(machine, previousFamily, op.family);
  const totalTime = totalBatches * route.batchMinutes;
  if (!Number.isSafeInteger(totalTime)) throw new Error("Operation exceeds scheduling precision");
  let remaining = totalBatches,
    shipped = 0,
    setupMinutes = 0;
  const segments: Portion[] = [];
  for (const span of spans) {
    let start = Math.max(span.start, earliest);
    const setup = remaining === totalBatches ? initial : machine.restartMinutes;
    if (op.split === "continuous" && span.end - start < setup + totalTime) continue;
    const batches = Math.min(
      remaining,
      Math.floor((span.end - start - setup) / route.batchMinutes)
    );
    if (batches <= 0) continue;
    if (setup) {
      segments.push({
        kind: remaining === totalBatches ? "setup" : "restart",
        start,
        end: start + setup,
        batches: 0,
        units: 0,
      });
      setupMinutes += setup;
      start += setup;
    }
    const units = Math.min(op.units - shipped, batches * route.batchUnits);
    const end = start + batches * route.batchMinutes;
    segments.push({ kind: "run", start, end, batches, units });
    remaining -= batches;
    shipped += units;
    if (!remaining) {
      return {
        machine: machine.id,
        start: segments[0].start,
        end,
        segments,
        setupMinutes,
        runMinutes: totalTime,
      };
    }
  }
  return null;
}
