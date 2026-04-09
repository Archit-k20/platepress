import { createHash } from "node:crypto";
import type { Plan } from "../types.js";
import { reconcileRun } from "../production.js";
import type { ProductionTrace } from "./model.js";

type Activity =
  | { action: "front" | "back"; good: number; waste: number }
  | { action: "discard"; stage: "front" | "finished"; count: number }
  | { action: "bind" | "reject-bound" | "ship"; count: number };
export function pressLogFromTrace(plan: Plan, t: ProductionTrace, copies: number) {
  if (plan.fingerprint !== t.fingerprint)
    throw new Error("Production trace belongs to another revision");
  if (!Number.isSafeInteger(copies) || copies < 1 || copies > 1_000_000)
    throw new Error("Expected 1–1,000,000 required copies");
  const eventRows: { id: string; sheet?: string; activity: Activity }[] = [];
  const signatures = new Map(plan.signatures.map((s) => [String(s.number), s.sheetIds]));
  const batches = new Map(t.batches.map((b) => [b.id, b]));
  const used = new Map<string, ProductionTrace["withdrawals"]>();
  for (const pick of t.withdrawals) {
    const arr = used.get(pick.event) ?? [];
    arr.push(pick);
    used.set(pick.event, arr);
  }
  for (const e of t.activity) {
    let index = 0;
    function emit(activity: Activity, sheet?: string) {
      if (eventRows.length >= 100_000) throw new Error("Projected press log exceeds event limit");
      const id = createHash("sha256")
        .update(JSON.stringify([t.order, e.id, index++]))
        .digest("hex");
      eventRows.push(sheet === undefined ? { id, activity } : { id, sheet, activity });
    }
    function books(action: "bind" | "reject-bound" | "ship", count: number) {
      for (let left = count; left > 0; left -= 1_000_000)
        emit({ action, count: Math.min(left, 1_000_000) });
    }
    function discard(sheet: string, stage: "front" | "finished", count: number) {
      for (let left = count; left > 0; left -= 1_000_000)
        emit({ action: "discard", stage, count: Math.min(left, 1_000_000) }, sheet);
    }
    const b = batches.get(e.id);
    switch (e.kind) {
      case "front":
      case "back": {
        let good = e.good,
          waste = e.scrap;
        while (good || waste) {
          const batch = Math.min(good, 1_000_000),
            reject = Math.min(waste, 1_000_000);
          emit({ action: e.kind, good: batch, waste: reject }, b!.part);
          good -= batch;
          waste -= reject;
        }
        break;
      }
      case "gather":
        if (e.scrap)
          for (const sheet of signatures.get(b!.part)!) discard(sheet, "finished", e.scrap);
        break;
      case "bind":
        books("bind", e.good + e.scrap);
        books("reject-bound", e.scrap);
        break;
      case "ship":
        books("ship", e.consumed);
        break;
      case "discard": {
        for (const pick of used.get(e.id) ?? []) {
          const parent = batches.get(pick.batch)!;
          switch (parent.stage) {
            case "front":
              discard(parent.part, "front", pick.quantity);
              break;
            case "duplex":
              discard(parent.part, "finished", pick.quantity);
              break;
            case "signature":
              for (const sheet of signatures.get(parent.part)!)
                discard(sheet, "finished", pick.quantity);
              break;
            case "book":
            case "package":
              books("reject-bound", pick.quantity);
              break;
          }
        }
        break;
      }
    }
  }
  const log = { fingerprint: t.fingerprint, copies, events: eventRows };
  return { log, reconciliation: reconcileRun(plan, log) };
}
