import { z } from "zod";
import { reconcileRun } from "./production.js";
import type { Plan } from "./types.js";

interface Lot {
  sheet: string;
  key: string;
  remaining: number;
}
interface Demand {
  sheet: string;
  front: string;
  finished: string;
  needed: number;
}
interface Transfer {
  from: string;
  to: string;
  quantity: number;
  action: "reuse-finished" | "print-back";
}

function allocate(
  lots: Lot[],
  demands: Demand[],
  phase: "front" | "finished",
  transfers: Transfer[]
) {
  const byId = new Map(lots.map((lot) => [lot.sheet, lot]));
  const pools = new Map<string, { lots: Lot[]; cursor: number }>();
  for (const lot of lots) {
    if (!lot.remaining) continue;
    let pool = pools.get(lot.key);
    if (!pool) pools.set(lot.key, (pool = { lots: [], cursor: 0 }));
    pool.lots.push(lot);
  }
  function take(lot: Lot, demand: Demand) {
    const quantity = Math.min(demand.needed, lot.remaining);
    if (!quantity) return;
    lot.remaining -= quantity;
    demand.needed -= quantity;
    transfers.push({
      from: lot.sheet,
      to: demand.sheet,
      quantity,
      action: phase === "finished" ? "reuse-finished" : "print-back",
    });
  }
  // Reserve material at its original address before allowing any cross-address
  // transfers. An early slot must not take a later slot's matching stack.
  for (const demand of demands) {
    const same = byId.get(demand.sheet);
    if (same && same.key === demand[phase]) take(same, demand);
  }
  for (const demand of demands) {
    const pool = pools.get(demand[phase]);
    if (!pool) continue;
    while (demand.needed && pool.cursor < pool.lots.length) {
      const lot = pool.lots[pool.cursor];
      take(lot, demand);
      if (!lot.remaining) pool.cursor++;
    }
  }
}

export function recoverRevision(before: Plan, after: Plan, log: unknown, copies: number) {
  if (before.jobId !== after.jobId) throw new Error("Recovery requires revisions of the same job");
  z.number().int().min(1).max(1_000_000).parse(copies);
  const balance = reconcileRun(before, log);
  const old = new Map(before.sheets.map((s) => [s.id, s]));
  const finishedLots = balance.sheets.map((s) => ({
    sheet: s.sheet,
    key: old.get(s.sheet)!.printHash,
    remaining: s.finished,
  }));
  const frontLots = balance.sheets.map((s) => ({
    sheet: s.sheet,
    key: old.get(s.sheet)!.frontHash,
    remaining: s.awaitingBack,
  }));
  const demands = after.sheets.map((s) => ({
    sheet: s.id,
    front: s.frontHash,
    finished: s.printHash,
    needed: copies,
  }));
  const transfers: Transfer[] = [];
  allocate(finishedLots, demands, "finished", transfers);
  allocate(frontLots, demands, "front", transfers);
  return {
    from: before.fingerprint,
    to: after.fingerprint,
    copies,
    transfers,
    printBothFaces: demands
      .filter((d) => d.needed)
      .map((d) => ({ sheet: d.sheet, quantity: d.needed })),
    surplus: balance.sheets
      .map((s, i) => ({
        sheet: s.sheet,
        finished: finishedLots[i].remaining,
        awaitingBack: frontLots[i].remaining,
      }))
      .filter((s) => s.finished || s.awaitingBack),
  };
}
