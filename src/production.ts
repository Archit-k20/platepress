import { z } from "zod";
import type { Plan } from "./types.js";
import { selectSheets } from "./reprint.js";

const quantity = z.number().int().min(0).max(1_000_000);
const runSchema = z.strictObject({
  copies: quantity.min(1),
  selection: z.unknown().optional(),
  stocks: z.array(
    z.strictObject({
      id: z.string(),
      onHand: quantity,
      packSize: quantity.min(1),
      setup: quantity.default(0),
      spoilageBps: z.number().int().min(0).max(9999).default(0),
    })
  ),
});

export function estimateRun(plan: Plan, input: unknown) {
  const spec = runSchema.parse(input);
  const sheets = spec.selection === undefined ? plan.sheets : selectSheets(plan, spec.selection);
  const formCounts = new Map<string, number>();
  for (const sheet of sheets) formCounts.set(sheet.stock, (formCounts.get(sheet.stock) ?? 0) + 1);
  const ledger = new Map(spec.stocks.map((s) => [s.id, s]));
  if (ledger.size !== spec.stocks.length) throw new Error("Duplicate inventory stock");
  const rows = [...formCounts].map(([id, forms]) => {
    const stock = ledger.get(id);
    if (!stock) throw new Error("Missing inventory for stock " + id);
    // Spoilage is a fraction of the gross running sheets. Round per form since a
    // surviving copy of one printed form cannot substitute for another.
    const runningPerForm = Math.ceil((spec.copies * 10_000) / (10_000 - stock.spoilageBps));
    const net = forms * spec.copies;
    const setup = forms * stock.setup;
    const required = forms * runningPerForm + setup;
    const shortfall = Math.max(0, required - stock.onHand);
    const buyPacks = Math.ceil(shortfall / stock.packSize);
    return {
      stock: id,
      forms,
      net,
      setup,
      spoilage: required - net - setup,
      required,
      shortfall,
      buyPacks,
      remaining: stock.onHand + buyPacks * stock.packSize - required,
    };
  });
  return {
    fingerprint: plan.fingerprint,
    copies: spec.copies,
    sheets: sheets.map((s) => s.id),
    stocks: rows,
  };
}

const activity = z.discriminatedUnion("action", [
  z.strictObject({ action: z.literal("front"), good: quantity, waste: quantity }),
  z.strictObject({ action: z.literal("back"), good: quantity, waste: quantity }),
  z.strictObject({
    action: z.literal("discard"),
    stage: z.enum(["front", "finished"]),
    count: quantity.min(1),
  }),
]);
const eventId = z.string().min(1).max(128);
const eventSchema = z.union([
  z.strictObject({ id: eventId, sheet: z.string(), activity }),
  z.strictObject({
    id: eventId,
    activity: z.strictObject({
      action: z.enum(["bind", "ship", "reject-bound"]),
      count: quantity.min(1),
    }),
  }),
]);
const logSchema = z.strictObject({
  fingerprint: z.string(),
  copies: quantity.min(1),
  events: z.array(eventSchema).max(100_000),
});

// Binding consumes one of every form. Store the common withdrawal once and
// maintain a range minimum for the independently changing finished stacks.
class FinishedStacks {
  private readonly tree: number[];
  private readonly size: number;

  constructor(forms: number) {
    this.size = 2 ** Math.ceil(Math.log2(forms));
    this.tree = Array(this.size * 2).fill(Infinity);
    this.tree.fill(0, this.size, this.size + forms);
    for (let i = this.size - 1; i > 0; i--) this.updateParent(i);
  }
  private updateParent(i: number) {
    this.tree[i] = Math.min(this.tree[2 * i], this.tree[2 * i + 1]);
  }
  set(index: number, value: number) {
    let i = this.size + index;
    this.tree[i] = value;
    while (i > 1) {
      i = Math.floor(i / 2);
      this.updateParent(i);
    }
  }
  get minimum() {
    return this.tree[1];
  }
}

export function reconcileRun(plan: Plan, input: unknown) {
  const log = logSchema.parse(input);
  if (log.fingerprint !== plan.fingerprint)
    throw new Error("Press log belongs to a different plan revision");
  const counts = new Map(
    plan.sheets.map((s) => [
      s.id,
      {
        sheet: s.id,
        stock: s.stock,
        issued: 0,
        awaitingBack: 0,
        finished: 0,
        waste: 0,
      },
    ])
  );
  const seen = new Map<string, string>();
  const index = new Map(plan.sheets.map((s, i) => [s.id, i]));
  const stacks = new FinishedStacks(plan.sheets.length);
  let bound = 0,
    shipped = 0,
    rejectedBooks = 0;
  for (const event of log.events) {
    const identity = JSON.stringify(["sheet" in event ? event.sheet : null, event.activity]);
    if (seen.has(event.id)) {
      if (seen.get(event.id) !== identity)
        throw new Error("Conflicting replay of event " + event.id);
      continue;
    }
    seen.set(event.id, identity);
    if (!("sheet" in event)) {
      const { action, count } = event.activity;
      if (action === "bind") {
        if (count > stacks.minimum - bound) throw new Error("Incomplete gatherings at " + event.id);
        bound += count;
      } else {
        if (count > bound - shipped - rejectedBooks)
          throw new Error("Insufficient bound books at " + event.id);
        if (action === "ship") shipped += count;
        else rejectedBooks += count;
      }
      continue;
    }
    const row = counts.get(event.sheet);
    if (!row) throw new Error("Unknown press log sheet: " + event.sheet);
    const op = event.activity;
    if (op.action === "front") {
      row.issued += op.good + op.waste;
      row.awaitingBack += op.good;
      row.waste += op.waste;
    } else if (op.action === "back") {
      if (op.good + op.waste > row.awaitingBack)
        throw new Error("Insufficient front-printed stock at " + event.id);
      row.awaitingBack -= op.good + op.waste;
      row.finished += op.good;
      stacks.set(index.get(row.sheet)!, row.finished);
      row.waste += op.waste;
    } else {
      const stage = op.stage === "front" ? "awaitingBack" : "finished";
      const available = row[stage] - (stage === "finished" ? bound : 0);
      if (op.count > available) throw new Error("Discard exceeds stock at " + event.id);
      row[stage] -= op.count;
      if (stage === "finished") stacks.set(index.get(row.sheet)!, row.finished);
      row.waste += op.count;
    }
  }
  const boundOnHand = bound - shipped - rejectedBooks;
  const remainingDemand = Math.max(0, log.copies - shipped - boundOnHand);
  const sheets = [...counts.values()].map((row) => {
    const finished = row.finished - bound;
    return {
      ...row,
      finished,
      incorporated: bound,
      missingFinished: Math.max(0, remainingDemand - finished),
      newFrontsNeeded: Math.max(0, remainingDemand - finished - row.awaitingBack),
    };
  });
  const collatable = stacks.minimum - bound;
  return {
    fingerprint: plan.fingerprint,
    acceptedEvents: seen.size,
    collatable,
    boundOnHand,
    shipped,
    rejectedBooks,
    deliverable: Math.min(Math.max(0, log.copies - shipped), boundOnHand + collatable),
    sheets,
  };
}
