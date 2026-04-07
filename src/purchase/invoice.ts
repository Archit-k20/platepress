import { z } from "zod";
import { instant, stockroomId } from "../inventory/schema.js";
import { safeAmount } from "./model.js";
import { prorate } from "./order.js";
import { receivingDesk, receivingLog } from "./receiving.js";

const amount = z.number().int().nonnegative();
const invoice = z
  .strictObject({
    id: stockroomId,
    order: stockroomId,
    vendor: stockroomId,
    currency: z.string().regex(/^[A-Z]{3}$/),
    at: instant,
    due: instant,
    lines: z
      .array(
        z.strictObject({
          stock: stockroomId,
          quantity: z.number().int().positive().max(200_000_000),
          net: amount,
        })
      )
      .max(128),
    freight: amount.default(0),
    total: amount,
  })
  .superRefine((i, ctx) => {
    if (!i.lines.length && !i.freight)
      ctx.addIssue({ code: "custom", message: "Invoice is empty" });
    if (i.at > i.due) ctx.addIssue({ code: "custom", message: "Invoice due before issue" });
    if (new Set(i.lines.map((l) => l.stock)).size !== i.lines.length)
      ctx.addIssue({ code: "custom", message: "Repeated invoice stock" });
  });
const submission = z.strictObject({
  tolerance: z
    .strictObject({
      absolute: amount.default(0),
      basisPoints: z.number().int().min(0).max(10_000).default(0),
    })
    .default({ absolute: 0, basisPoints: 0 }),
  invoices: z.array(invoice).max(20_000),
});
export interface InvoiceFinding {
  code:
    | "quantity"
    | "price"
    | "vendor"
    | "order"
    | "currency"
    | "stock"
    | "freight"
    | "arithmetic"
    | "predates-order";
  stock?: string;
  expected: number | string;
  actual: number | string;
}
export interface InvoiceDecision {
  invoice: string;
  at: string;
  due: string;
  status: "approved" | "hold";
  amount: number;
  findings: InvoiceFinding[];
}
interface ReceiptPoint {
  at: string;
  stock: string;
  quantity: number;
}
function receiptTimeline(journal: z.output<typeof receivingLog>): ReceiptPoint[] {
  const timeline: ReceiptPoint[] = [];
  const lots = new Map<string, { stock: string; quantity: number }>();
  const seen = new Set<string>();
  for (const e of journal.events) {
    if (seen.has(e.id)) continue;
    seen.add(e.id);
    if (e.kind === "receipt") {
      lots.set(e.lot, e);
      if (e.inspection === "accept")
        timeline.push({ at: e.at, stock: e.stock, quantity: e.quantity });
    } else if (e.kind === "inspect" && e.decision === "accept") {
      const l = lots.get(e.lot)!;
      timeline.push({ at: e.at, stock: l.stock, quantity: l.quantity });
    }
  }
  return timeline;
}
export function matchInvoices(receiving: unknown, input: unknown) {
  const journal = receivingLog.parse(receiving);
  const desk = receivingDesk(journal);
  const o = desk.order,
