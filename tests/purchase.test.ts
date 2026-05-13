import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import {
  quoteBasket,
  issueOrders,
  matchInvoices,
  postPurchaseStock,
  receivingDesk,
  prorate,
} from "../src/purchase/index.js";
import { inventoryAt } from "../src/inventory/ledger.js";
import { goodsCost, deliveryDate } from "../src/purchase/pricing.js";
import { requestSchema } from "../src/purchase/model.js";

const raw = () =>
  JSON.parse(readFileSync(new URL("../examples/purchase/offers.json", import.meta.url), "utf8"));
const order = () =>
  issueOrders(raw(), [
    { offer: "mill-cover", packs: 1 },
    { offer: "mill-text", packs: 4 },
  ])[0];
const empty = { version: 1, transactions: [] };
const at = (d: number) => "2026-02-" + String(d).padStart(2, "0") + "T09:00:00Z";
const received = {
  id: "dock-1",
  at: at(10),
  kind: "receipt",
  stock: "text",
  quantity: 300,
  bin: "A1",
  lot: "T1",
  deliveryNote: "D-9",
  inspection: "hold",
};
const inspection = {
  id: "grade-1",
  at: at(11),
  kind: "inspect",
  lot: "T1",
  decision: "accept",
  reason: "Grain and shade accepted",
};
function invoice(id: string, day: number, qty: number, net: number) {
  return {
    id,
    at: at(day),
    due: at(28),
    order: order().id,
    vendor: "mill",
    currency: "USD",
    lines: [{ stock: "text", quantity: qty, net }],
    total: net,
  };
}
describe("paper sourcing", () => {
  it("pairs two grades on one PO when the supplier waives freight", () => {
    const q = quoteBasket(raw());
    expect(q.status).toBe("optimal");
    expect(q.basket).toMatchObject({
      total: 5000,
      surplus: 60,
      latestArrival: "2026-02-10",
      vendors: [{ vendor: "mill", freight: 0 }],
    });
    expect(q.basket!.lines.map((l) => l.packs)).toEqual([1, 4]);
    expect(order().total).toBe(q.basket!.total);
  });
  it("purchases one extra pack when it costs less than shared freight", () => {
    const r = raw();
    r.demand = [{ stock: "cover", quantity: 90, maxSurplus: 110, requiredOn: "2026-02-10" }];
    r.vendors[0].freight = 2000;
    r.vendors[0].freeFreightAt = 2500;
    expect(quoteBasket(r).basket!.lines[0].packs).toBe(2);
    r.vendors[0].minimum = 3000;
    expect(quoteBasket(r).status).toBe("infeasible");
  });
  it("keeps capacity, vendor preference, validity and delivery exclusions visible", () => {
    const r = raw();
    r.offers[0].validThrough = "2026-02-05";
    r.demand[1].allowedVendors = ["mill"];
    r.demand[1].requiredOn = "2026-02-06";
    const q = quoteBasket(r);
    expect(q.status).toBe("infeasible");
    expect(q.availability.flatMap((g) => g.rejected.map((r) => r.reason)).sort()).toEqual([
      "expired",
      "late",
      "vendor",
    ]);
  });
  it("respects pack multiples, lead-day exceptions and a strict search budget", () => {
    const r = raw();
    r.offers[0].orderMultiple = 2;
    expect(quoteBasket(r).availability.find((g) => g.stock === "cover")?.rejected[0].reason).toBe(
      "quantity"
    );
    const parsed = requestSchema.parse(raw());
    const v = parsed.vendors[0];
    v.dispatch.closed = ["2026-02-09"];
    v.dispatch.open = ["2026-02-07"];
    expect(deliveryDate(parsed.at, v, 1)).toBe("2026-02-10");
    expect(deliveryDate("2026-02-06T16:59:59Z", v, 0)).toBe("2026-02-06");
    const q = quoteBasket({ ...raw(), searchLimit: 1 });
    expect(q).toMatchObject({ status: "limit", visited: 1, basket: null });
  });
  it("prices marginal bands independently and validates selected offers on issue", () => {
    const parsed = requestSchema.parse(raw()),
      o = parsed.offers[1];
    expect(goodsCost({ ...o, pricing: "graduated" }, 4)).toBe(3900);
    expect(goodsCost(o, 4)).toBe(3600);
    expect(() => issueOrders(raw(), [{ offer: "mill-cover", packs: 1 }])).toThrow(
      /Missing purchase stock/
    );
    expect(() => issueOrders(raw(), [{ offer: "mill-cover", packs: 2 }])).toThrow(/pack count/);
  });
  it("uses exact rounding at invoice boundaries even near integer limits", () => {
    expect([1, 2, 3].map((n) => prorate(100, n, 3))).toEqual([33, 67, 100]);
    expect(prorate(Number.MAX_SAFE_INTEGER, 2, 2)).toBe(Number.MAX_SAFE_INTEGER);
  });
});
describe("receiving and matching", () => {
  it("carries accepted, held, refused and cancelled sheets to separate balances", () => {
    const events = [
      received,
      inspection,
      {
        id: "refused",
        kind: "refuse",
        quantity: 50,
        stock: "text",
        at: at(12),
        deliveryNote: "T2",
        reason: "wrong caliper",
      },
      {
        id: "cancel",
        kind: "cancel",
        quantity: 100,
        stock: "text",
        at: at(13),
        reason: "replanned run",
      },
    ];
    const before = receivingDesk({ order: order(), events }, at(10));
    expect(before.lines.find((l) => l.stock === "text")).toMatchObject({
      open: 100,
      held: 300,
      accepted: 0,
      receivedValue: 0,
    });
    const after = receivingDesk({ order: order(), events: [...events, received] });
    expect(after.lines.find((l) => l.stock === "text")).toMatchObject({
      open: 0,
      held: 0,
      accepted: 300,
      refused: 50,
      cancelled: 100,
      receivedValue: 2700,
    });
  });
  it("publishes physical movements once and reopens rejected sheets for a replacement", () => {
    const events = [received, { ...inspection, decision: "reject" }];
    const log = { order: order(), events };
    const journal = postPurchaseStock(empty, log);
    expect(postPurchaseStock(journal, log)).toEqual(journal);
    expect(inventoryAt(journal).totals[0]).toMatchObject({ onHand: 0, usable: 0 });
    expect(receivingDesk(log).lines.find((l) => l.stock === "text")).toMatchObject({
      open: 400,
      refused: 300,
    });
    expect(() =>
      receivingDesk({ ...log, events: [received, { ...received, quantity: 1 }] })
    ).toThrow(/Conflicting purchase event/);
  });
  it("rejects overreceipt and receipts out of event order without mutating inputs", () => {
    const log = { order: order(), events: [received] };
    expect(() =>
      postPurchaseStock(empty, {
        ...log,
        events: [received, { ...received, id: "other", lot: "T2" }],
      })
    ).toThrow(/open balance/);
    expect(empty.transactions).toHaveLength(0);
    expect(() =>
      receivingDesk({ ...log, events: [received, { ...inspection, at: at(9) }] })
    ).toThrow(/Out-of-order/);
  });
  it("matches against released quantities at the invoice time and holds a whole discrepant bill", () => {
    const log = { order: order(), events: [received, inspection] };
    const early = invoice("early", 10, 200, 1800),
      bad = invoice("overcharge", 11, 100, 925),
      ok = invoice("final", 12, 300, 2700);
    const report = matchInvoices(log, { invoices: [ok, early, bad, ok] });
    expect(report.approved).toBe(2700);
    expect(report.held).toBe(2725);
    expect(report.decisions.map((d) => d.findings.map((f) => f.code))).toEqual([
      ["quantity"],
      ["price"],
      [],
    ]);
    expect(report.unbilled.find((l) => l.stock === "text")?.available).toBe(0);
  });
  it("applies tolerance to line value and never reuses matched sheets", () => {
    const log = { order: order(), events: [received, inspection] };
    const a = invoice("a", 11, 200, 1810),
      b = invoice("b", 12, 150, 1350);
    const report = matchInvoices(log, { invoices: [a, b], tolerance: { absolute: 10 } });
    expect(report.decisions[0].status).toBe("approved");
    expect(report.decisions[1].findings).toEqual([
      { code: "quantity", stock: "text", expected: 100, actual: 150 },
    ]);
  });
});
