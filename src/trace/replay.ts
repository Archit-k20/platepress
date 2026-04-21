import { inventoryAt } from "../inventory/ledger.js";
import { instant } from "../inventory/schema.js";
import type { Plan } from "../types.js";
import {
  traceJournal,
  type Batch,
  type Link,
  type ProductionTrace,
  type Usage,
  type Stage,
  type ProductionEvent,
} from "./model.js";
type Picks = { batch: string; quantity: number }[];
export function productionTrace(
  plan: Plan,
  stockLedger: unknown,
  input: unknown,
  asOf?: string
): ProductionTrace {
  const journal = traceJournal.parse(input);
  if (journal.fingerprint !== plan.fingerprint)
    throw new Error("Traveler fingerprint differs from planned job");
  if (asOf) instant.parse(asOf);
  const stock = inventoryAt(stockLedger, asOf);
  const issues = new Map(
    stock.issues.filter((i) => i.order === journal.order).map((i) => [i.id, { ...i, printed: 0 }])
  );
  const lots = new Map(stock.lots.map((l) => [l.id, l]));
  const sheets = new Map(plan.sheets.map((s) => [s.id, s])),
    signatures = new Map(plan.signatures.map((s) => [s.number, s]));
  const batches = new Map<string, Batch>(),
    tags = new Map<string, Batch>();
  const links: Link[] = [],
    activity: Usage[] = [],
    seen = new Map<string, string>();
  const withdrawals: ProductionTrace["withdrawals"] = [];
  let clock: string | null = null;
  function produce(e: ProductionEvent, stage: Stage, part: string, quantity: number, bin: string) {
    const batch: Batch = {
      id: e.id,
      at: e.at,
      stage,
      part,
      produced: quantity,
      available: quantity,
      held: false,
      bin,
      issue: null,
      stockLot: null,
      tag: null,
      shippedTo: null,
      delivery: null,
    };
    batches.set(e.id, batch);
    return batch;
  }
  function resolve(picks: Picks, allowHeld = false) {
    const seen = new Set<string>();
    return picks.map((p) => {
      if (seen.has(p.batch)) throw new Error("Duplicate stack pick " + p.batch);
      seen.add(p.batch);
      const batch = batches.get(p.batch);
      if (!batch || batch.available < p.quantity)
        throw new Error("Insufficient physical stack " + p.batch);
      if (batch.held && !allowHeld) throw new Error("Production stack on hold " + p.batch);
      return { batch, quantity: p.quantity };
    });
  }
  function use(rows: ReturnType<typeof resolve>, child: string | null, event: string = child!) {
    let total = 0;
    for (const r of rows) {
      r.batch.available -= r.quantity;
      total += r.quantity;
      withdrawals.push({ event, batch: r.batch.id, quantity: r.quantity });
      if (child) links.push({ parent: r.batch.id, child, quantity: r.quantity });
    }
    if (!Number.isSafeInteger(total)) throw new Error("Production quantity exceeds safe range");
    return total;
  }
  function assemble(
    e: Extract<ProductionEvent, { kind: "back" | "gather" | "bind" }>,
    stage: Stage,
    expected: string[]
  ) {
    const amount = e.good + e.scrap;
    if (!amount) throw new Error("Empty production run");
    const totals = new Map(expected.map((id) => [id, 0])),
      rows = resolve(e.picks);
    for (const r of rows) {
      const b = r.batch;
      if (b.stage !== stage || !totals.has(b.part))
        throw new Error("Wrong form or stage at " + e.id + ": " + b.id);
      totals.set(b.part, totals.get(b.part)! + r.quantity);
    }
    for (const [id, n] of totals)
      if (n !== amount) throw new Error("Incomplete component count for " + id + " at " + e.id);
    return use(rows, e.id);
  }
  for (const e of journal.events) {
    if (asOf && e.at > asOf) continue;
    const str = JSON.stringify(e);
    if (seen.get(e.id) === str) continue;
    if (seen.has(e.id) || (clock !== null && e.at < clock))
      throw new Error("Conflicting or out-of-order traveler event " + e.id);
    seen.set(e.id, str);
    clock = e.at;
    let good = 0,
      scrap = 0,
      consumed = 0;
    switch (e.kind) {
      case "front": {
        const sheet = sheets.get(e.sheet),
          raw = issues.get(e.issue);
        if (!sheet || !raw || raw.at > e.at || lots.get(raw.lot)!.stock !== sheet.stock)
          throw new Error("Issued paper does not match front form or order " + e.id);
        consumed = e.good + e.scrap;
        if (!consumed || raw.printed + consumed > raw.quantity - raw.returned)
          throw new Error("Front output exceeds net issued paper " + e.issue);
        good = e.good;
        scrap = e.scrap;
        raw.printed += consumed;
        const b = produce(e, "front", e.sheet, good, e.bin);
        b.issue = raw.id;
        b.stockLot = raw.lot;
        break;
      }
      case "back": {
        if (!sheets.has(e.sheet)) throw new Error("Unknown reverse form " + e.sheet);
        consumed = assemble(e, "front", [e.sheet]);
        good = e.good;
        scrap = e.scrap;
        produce(e, "duplex", e.sheet, good, e.bin);
        break;
      }
      case "gather": {
        const sig = signatures.get(e.signature);
        if (!sig) throw new Error("Unknown signature " + e.signature);
        consumed = assemble(e, "duplex", sig.sheetIds);
        good = e.good;
        scrap = e.scrap;
        produce(e, "signature", String(sig.number), good, e.bin);
        break;
      }
      case "bind": {
        consumed = assemble(
          e,
          "signature",
          plan.signatures.map((s) => String(s.number))
        );
        good = e.good;
        scrap = e.scrap;
        produce(e, "book", plan.jobId, good, e.bin);
        break;
      }
      case "transfer": {
        const rows = resolve(e.picks),
          first = rows[0].batch;
        if (
          first.stage === "package" ||
          rows.some((r) => r.batch.stage !== first.stage || r.batch.part !== first.part)
        )
          throw new Error("Only identical unpacked components can share a transfer stack");
        consumed = use(rows, e.id);
        good = consumed;
        produce(e, first.stage, first.part, good, e.bin);
        break;
      }
      case "pack": {
        if (tags.has(e.tag)) throw new Error("Repeated physical carton tag " + e.tag);
        const rows = resolve(e.picks);
        if (rows.some((r) => r.batch.stage !== "book"))
          throw new Error("Only bound books can enter a carton");
        consumed = use(rows, e.id);
        good = consumed;
        const b = produce(e, "package", plan.jobId, good, e.bin);
        b.tag = e.tag;
        tags.set(e.tag, b);
        break;
      }
      case "discard": {
        const rows = resolve(e.picks, true);
        if (rows.some((r) => r.batch.stage === "package" && r.quantity !== r.batch.available))
          throw new Error("Packed cartons must be discarded whole");
        consumed = use(rows, null, e.id);
        scrap = consumed;
        break;
      }
      case "inspect": {
        const b = batches.get(e.batch);
        if (!b || !b.available) throw new Error("No physical stack remains for inspection");
        b.held = e.decision === "hold";
        break;
      }
      case "ship": {
        if (new Set(e.packages).size !== e.packages.length)
          throw new Error("Duplicate carton tag on delivery");
        for (const id of e.packages) {
          const b = tags.get(id);
          if (!b || b.held || b.available === 0)
            throw new Error("Carton not available for shipping " + id);
          b.shippedTo = e.destination;
          b.delivery = e.delivery;
          consumed += b.available;
          b.available = 0;
        }
        break;
      }
    }
    activity.push({ id: e.id, at: e.at, kind: e.kind, good, scrap, consumed });
  }
  return {
    fingerprint: plan.fingerprint,
    order: journal.order,
    asOf: asOf ?? clock,
    batches: [...batches.values()],
    links,
    activity,
    withdrawals,
    issues: [...issues.values()].map((i) => ({
      issue: i.id,
      stockLot: i.lot,
      usable: i.quantity - i.returned,
      printed: i.printed,
      unprinted: i.quantity - i.returned - i.printed,
    })),
    stockLots: stock.lots.map((l) => ({ id: l.id, origin: l.origin })),
  };
}
