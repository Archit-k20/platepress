import { z } from "zod";
import {
  instant,
  stockroomId,
  type StockTransaction,
  type StockOperation,
} from "../inventory/schema.js";
import { appendStockTransactions } from "../inventory/ledger.js";
import { orderSchema, documentId, prorate, type PurchaseOrder } from "./order.js";

const qty = z.number().int().min(1).max(100_000_000);
const reason = z.string().min(1).max(512);
const eventHead = { id: stockroomId, at: instant };
const receipt = z.strictObject({
  ...eventHead,
  kind: z.literal("receipt"),
  stock: stockroomId,
  lot: stockroomId,
  bin: stockroomId,
  quantity: qty,
  inspection: z.enum(["accept", "hold"]),
  expires: instant.optional(),
  deliveryNote: stockroomId,
});
const inspect = z.strictObject({
  ...eventHead,
  kind: z.literal("inspect"),
  lot: stockroomId,
  decision: z.enum(["accept", "reject"]),
  reason,
});
const refusal = z.strictObject({
  ...eventHead,
  kind: z.literal("refuse"),
  stock: stockroomId,
  quantity: qty,
  deliveryNote: stockroomId,
  reason,
});
const cancel = z.strictObject({
  ...eventHead,
  kind: z.literal("cancel"),
  stock: stockroomId,
  quantity: qty,
  reason,
});
const promise = z.strictObject({
  ...eventHead,
  kind: z.literal("promise"),
  stock: stockroomId,
  expected: instant,
  reason,
});
export const receivingEvent = z.discriminatedUnion("kind", [
  receipt,
  inspect,
  refusal,
  cancel,
  promise,
]);
export const receivingLog = z.strictObject({
  order: orderSchema,
  events: z.array(receivingEvent).max(100_000),
});
type ReceiptEvent = z.output<typeof receivingEvent>;
export interface LineAccount {
  stock: string;
  ordered: number;
  required: number;
  accepted: number;
  held: number;
  refused: number;
  cancelled: number;
  open: number;
  expected: string;
  receivedValue: number;
}
export interface ReceivedLot {
  lot: string;
  stock: string;
  bin: string;
  quantity: number;
  received: string;
  inspection: "accepted" | "held" | "rejected";
  deliveryNote: string;
}
export interface DeskSnapshot {
  order: PurchaseOrder;
  lines: LineAccount[];
  lots: ReceivedLot[];
  stockTransactions: StockTransaction[];
  events: number;
  asOf: string;
  status: "open" | "inspection" | "complete";
  acceptedValue: number;
}
function lineFor(state: Map<string, LineAccount>, id: string) {
  const l = state.get(id);
  if (!l) throw new Error("Stock is absent from purchase order: " + id);
  return l;
}
function ensureOpen(l: LineAccount, quantity: number) {
  if (quantity > l.open) throw new Error("Quantity exceeds open balance for " + l.stock);
}
function tx(order: string, event: ReceiptEvent, operations: StockOperation[]): StockTransaction {
  return { id: documentId("delivery", [order, event.id]), at: event.at, operations };
}
export function receivingDesk(input: unknown, asOf?: string): DeskSnapshot {
  const journal = receivingLog.parse(input),
    o = journal.order;
  if (asOf && instant.parse(asOf) < o.placed) throw new Error("As-of precedes purchase order");
  const lines = new Map(
    o.lines.map((l) => [
      l.stock,
      {
        stock: l.stock,
        ordered: l.ordered,
        required: l.required,
        accepted: 0,
        held: 0,
        refused: 0,
        cancelled: 0,
        open: l.ordered,
        expected: l.arrival + "T23:59:59Z",
        receivedValue: 0,
      },
    ])
  );
  const lots = new Map<string, ReceivedLot>();
  const seen = new Map<string, string>();
  const stockTransactions: StockTransaction[] = [];
  let cursor = o.placed;
  for (const e of journal.events) {
    if (asOf && asOf < e.at) continue;
    const serialized = JSON.stringify(e);
    const prior = seen.get(e.id);
    if (prior === serialized) continue;
    if (prior) throw new Error("Conflicting purchase event " + e.id);
    if (e.at < cursor) throw new Error("Out-of-order purchase event " + e.id);
    cursor = e.at;
    seen.set(e.id, serialized);
    if (e.kind === "inspect") {
      const lot = lots.get(e.lot);
      if (!lot || lot.inspection !== "held")
        throw new Error("Inspection requires a held purchase lot");
      const l = lineFor(lines, lot.stock);
      l.held -= lot.quantity;
      if (e.decision === "accept") {
        lot.inspection = "accepted";
        l.accepted += lot.quantity;
        stockTransactions.push(
          tx(o.id, e, [{ kind: "grade", lot: e.lot, status: "released", reason: e.reason }])
        );
      } else {
        lot.inspection = "rejected";
        l.open += lot.quantity;
        l.refused += lot.quantity;
        stockTransactions.push(
          tx(o.id, e, [
            { kind: "scrap", lot: e.lot, bin: lot.bin, quantity: lot.quantity, reason: e.reason },
          ])
        );
      }
      continue;
    }
    const l = lineFor(lines, e.stock);
    if (e.kind === "promise") {
      if (!l.open || e.expected < e.at)
        throw new Error("Promise requires pending sheets and a future delivery");
      l.expected = e.expected;
      continue;
    }
    ensureOpen(l, e.quantity);
    if (e.kind === "cancel") {
      l.cancelled += e.quantity;
      l.open -= e.quantity;
      continue;
    }
    if (e.kind === "refuse") {
      l.refused += e.quantity;
      continue;
    }
    if (lots.has(e.lot)) throw new Error("Repeated delivery lot " + e.lot);
    if (e.expires && e.expires <= e.at) throw new Error("Purchase lot already expired");
    const accepted = e.inspection === "accept";
    lots.set(e.lot, {
      lot: e.lot,
      stock: e.stock,
      bin: e.bin,
      quantity: e.quantity,
      received: e.at,
      inspection: accepted ? "accepted" : "held",
      deliveryNote: e.deliveryNote,
    });
    l.open -= e.quantity;
    if (accepted) l.accepted += e.quantity;
    else l.held += e.quantity;
    stockTransactions.push(
      tx(o.id, e, [
        {
          kind: "receive",
          lot: e.lot,
          bin: e.bin,
          stock: e.stock,
          quantity: e.quantity,
          status: accepted ? "released" : "quarantine",
          supplier: o.vendor,
          ...(e.expires ? { expires: e.expires } : {}),
        },
      ])
    );
  }
  const accounts = [...lines.values()];
  let acceptedValue = 0;
  for (const item of o.lines) {
    const l = lines.get(item.stock)!;
    l.receivedValue = prorate(item.goods, l.accepted, l.ordered) + (l.accepted ? item.setup : 0);
    acceptedValue += l.receivedValue;
  }
  return {
    order: o,
    lines: accounts,
    lots: [...lots.values()],
    stockTransactions,
    events: seen.size,
    asOf: asOf ?? cursor,
    acceptedValue,
    status: accounts.some((l) => l.open)
      ? "open"
      : accounts.some((l) => l.held)
        ? "inspection"
        : "complete",
  };
}
export function postPurchaseStock(ledger: unknown, input: unknown) {
  const desk = receivingDesk(input);
  return appendStockTransactions(ledger, desk.stockTransactions);
}
