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
