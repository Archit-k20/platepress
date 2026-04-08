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
    spec = submission.parse(input);
  const timeline = receiptTimeline(journal);
  const accepted = new Map<string, number>(),
    billed = new Map<string, number>();
  const priceByStock = new Map(o.lines.map((l) => [l.stock, l]));
  const decisions: InvoiceDecision[] = [];
  const seen = new Map<string, string>();
  let cursor = 0,
    freightBilled = 0,
    approved = 0,
    held = 0;
  // Same-second submissions retain their order in the input queue.
  for (const i of [...spec.invoices].sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0))) {
    const key = JSON.stringify(i);
    if (seen.get(i.id) === key) continue;
    if (seen.has(i.id)) throw new Error("Conflicting invoice " + i.id);
    seen.set(i.id, key);
    while (cursor < timeline.length && timeline[cursor].at <= i.at) {
      const p = timeline[cursor++];
      accepted.set(p.stock, (accepted.get(p.stock) ?? 0) + p.quantity);
    }
    const findings: InvoiceFinding[] = [];
    if (i.at < o.placed)
      findings.push({ code: "predates-order", expected: o.placed, actual: i.at });
    if (i.order !== o.id) findings.push({ code: "order", expected: o.id, actual: i.order });
    if (i.vendor !== o.vendor)
      findings.push({ code: "vendor", expected: o.vendor, actual: i.vendor });
    if (i.currency !== o.currency)
      findings.push({ code: "currency", expected: o.currency, actual: i.currency });
    const total = safeAmount(i.lines.reduce((n, l) => n + l.net, i.freight));
    if (total !== i.total) findings.push({ code: "arithmetic", expected: total, actual: i.total });
    if (i.freight > o.freight - freightBilled)
      findings.push({ code: "freight", expected: o.freight - freightBilled, actual: i.freight });
    for (const l of i.lines) {
      const price = priceByStock.get(l.stock);
      if (!price) {
        findings.push({
          code: "stock",
          stock: l.stock,
          expected: "ordered stock",
          actual: l.stock,
        });
        continue;
      }
      const prior = billed.get(l.stock) ?? 0;
      const available = (accepted.get(l.stock) ?? 0) - prior;
      if (l.quantity > available)
        findings.push({
          code: "quantity",
          stock: l.stock,
          expected: available,
          actual: l.quantity,
        });
      if (prior + l.quantity > price.ordered) continue;
      const expected =
        prorate(price.goods, prior + l.quantity, price.ordered) -
        prorate(price.goods, prior, price.ordered) +
        (prior === 0 ? price.setup : 0);
      const relative = Number((BigInt(expected) * BigInt(spec.tolerance.basisPoints)) / 10_000n);
      if (Math.abs(l.net - expected) > Math.max(relative, spec.tolerance.absolute))
        findings.push({ code: "price", stock: l.stock, expected, actual: l.net });
    }
    if (findings.length) held = safeAmount(held + i.total);
    else {
      approved = safeAmount(approved + i.total);
      freightBilled += i.freight;
      for (const l of i.lines) billed.set(l.stock, (billed.get(l.stock) ?? 0) + l.quantity);
    }
    decisions.push({
      invoice: i.id,
      at: i.at,
      due: i.due,
      status: findings.length ? "hold" : "approved",
      amount: i.total,
      findings,
    });
  }
  return {
    order: o.id,
    currency: o.currency,
    approved,
    held,
    freightOutstanding: o.freight - freightBilled,
    decisions,
    unbilled: desk.lines.map((l) => ({
      stock: l.stock,
      accepted: l.accepted,
      billed: billed.get(l.stock) ?? 0,
      available: l.accepted - (billed.get(l.stock) ?? 0),
    })),
  };
}
