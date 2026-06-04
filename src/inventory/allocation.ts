import { z } from "zod";
import { estimateRun } from "../production.js";
import type { Plan } from "../types.js";
import { inventoryAt, appendStockTransaction } from "./ledger.js";
import {
  instant,
  stockroomId,
  type StockBalance,
  type StockOperation,
  type StockTransaction,
} from "./schema.js";

const demandSchema = z.strictObject({
  id: stockroomId,
  order: stockroomId,
  at: instant,
  until: instant.optional(),
  strategy: z.enum(["fifo", "expiry", "fewest-picks"]).default("expiry"),
  allowPartial: z.boolean().default(false),
  demands: z
    .array(
      z.strictObject({
        stock: stockroomId,
        quantity: z.number().int().min(1).max(100_000_000),
        bins: z.array(stockroomId).min(1).optional(),
        lots: z.array(stockroomId).min(1).optional(),
      })
    )
    .min(1)
    .max(4096),
});
export type AllocationDemand = z.input<typeof demandSchema>;
const compare = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
export function allocateStock(ledger: unknown, input: unknown) {
  const request = demandSchema.parse(input);
  if (request.until && request.until <= request.at)
    throw new Error("Allocation deadline must follow allocation time");
  const current = inventoryAt(ledger);
  if (current.asOf && request.at < current.asOf)
    throw new Error("Propose an allocation at or after the latest transaction");
  const view = inventoryAt(ledger, request.at);
  const lots = new Map(view.lots.map((l) => [l.id, l]));
  const existingHolds = new Map(
    view.holds
      .filter((h) => h.order === request.order)
      .map((h) => [JSON.stringify([h.lot, h.bin]), h])
  );
  const balances = view.balances.map((p) => ({ ...p }));
  const operations: Extract<StockOperation, { kind: "reserve" }>[] = [];
  const rows: {
    stock: string;
    requested: number;
    reserved: number;
    shortfall: number;
    picks: { lot: string; bin: string; quantity: number }[];
  }[] = [];
  for (const item of request.demands) {
    const bins = item.bins ? new Map(item.bins.map((b, i) => [b, i])) : null;
    const allowed = item.lots ? new Set(item.lots) : null;
    const candidates = balances.filter((p) => {
      const l = lots.get(p.lot)!;
      if (
        p.stock !== item.stock ||
        !p.usable ||
        (bins && !bins.has(p.bin)) ||
        (allowed && !allowed.has(p.lot))
      )
        return false;
      if (request.until && l.expires && l.expires < request.until) return false;
      const held = existingHolds.get(JSON.stringify([p.lot, p.bin]));
      return !held || held.until === (request.until ?? l.expires);
    });
    const rank = (a: StockBalance, b: StockBalance) => {
      const left = lots.get(a.lot)!,
        right = lots.get(b.lot)!;
      if (request.strategy === "fewest-picks" && a.usable !== b.usable) return b.usable - a.usable;
      if (request.strategy === "expiry") {
        const expiry = compare(left.expires ?? "~", right.expires ?? "~");
        if (expiry) return expiry;
      }
      return (
        compare(left.received, right.received) ||
        (bins ? bins.get(a.bin)! - bins.get(b.bin)! : 0) ||
        compare(a.lot, b.lot) ||
        compare(a.bin, b.bin)
      );
    };
    candidates.sort(rank);
    let remaining = item.quantity;
    const picks: { lot: string; bin: string; quantity: number }[] = [];
    for (const position of candidates) {
      if (!remaining) break;
      const quantity = Math.min(position.usable, remaining);
      const pick = { lot: position.lot, bin: position.bin, quantity };
      picks.push(pick);
      operations.push({
        kind: "reserve",
        ...pick,
        order: request.order,
        ...(request.until ? { until: request.until } : {}),
      });
      position.usable -= quantity;
      remaining -= quantity;
    }
    rows.push({
      stock: item.stock,
      requested: item.quantity,
      reserved: item.quantity - remaining,
      shortfall: remaining,
      picks,
    });
  }
  const complete = rows.every((r) => !r.shortfall);
  let transaction: StockTransaction | null = null;
  if (operations.length && (complete || request.allowPartial)) {
    transaction = { id: request.id, at: request.at, operations };
    appendStockTransaction(ledger, transaction);
  }
  return { order: request.order, asOf: request.at, complete, rows, transaction };
}

const orderSchema = z.strictObject({
  id: stockroomId,
  order: stockroomId,
  at: instant,
  until: instant.optional(),
  copies: z.number().int().min(1).max(1_000_000),
  selection: z.unknown().optional(),
  strategy: z.enum(["fifo", "expiry", "fewest-picks"]).default("expiry"),
  allowPartial: z.boolean().default(false),
  stocks: z.array(
    z.strictObject({
      id: stockroomId,
      packSize: z.number().int().min(1).max(1_000_000),
      setup: z.number().int().min(0).max(1_000_000).default(0),
      spoilageBps: z.number().int().min(0).max(9999).default(0),
    })
  ),
});
export function allocatePrintRun(plan: Plan, ledger: unknown, input: unknown) {
  const spec = orderSchema.parse(input);
  // Estimate requirements independently of stock caps; the lot allocator applies
  // release status, expiry and existing reservations when determining availability.
  const estimate = estimateRun(plan, {
    copies: spec.copies,
    selection: spec.selection,
    stocks: spec.stocks.map((s) => ({ ...s, onHand: 0 })),
  });
  const allocation = allocateStock(ledger, {
    id: spec.id,
    order: spec.order,
    at: spec.at,
    until: spec.until,
    strategy: spec.strategy,
    allowPartial: spec.allowPartial,
    demands: estimate.stocks.map((s) => ({ stock: s.stock, quantity: s.required })),
  });
  const sizes = new Map(spec.stocks.map((s) => [s.id, s.packSize]));
  return {
    fingerprint: plan.fingerprint,
    copies: spec.copies,
    forms: estimate.sheets,
    allocation,
    purchase: allocation.rows
      .filter((r) => r.shortfall)
      .map((r) => {
        const packSize = sizes.get(r.stock)!;
        const packs = Math.ceil(r.shortfall / packSize);
        return {
          stock: r.stock,
          shortfall: r.shortfall,
          packs,
          packSize,
          excess: packs * packSize - r.shortfall,
        };
      }),
  };
}
