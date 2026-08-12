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
