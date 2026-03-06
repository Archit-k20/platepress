import {
  instant,
  ledger,
  transaction,
  type Lot,
  type StockBalance,
  type StockHold,
  type StockIssue,
  type StockOperation,
  type StockSnapshot,
  type StockTransaction,
} from "./schema.js";

const key = (...parts: string[]) => JSON.stringify(parts);
const byKey = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
interface Position {
  lot: string;
  bin: string;
  onHand: number;
  reserved: number;
}
export interface StockMovement {
  id: string;
  at: string;
  operation: number;
  kind: string;
  lot: string;
  bin: string;
  delta: number;
  reservedDelta: number;
}

class Inventory {
  private lots = new Map<string, Lot>();
  private positions = new Map<string, Position>();
  private holds = new Map<string, StockHold>();
  private issues = new Map<string, StockIssue>();
  private seen = new Map<string, string>();
  private clock: string | null = null;
  private rows: StockMovement[] = [];
  private expirations: { until: string; hold: string }[] = [];

  constructor(private audit: boolean) {}

  private lot(id: string): Lot {
    const lot = this.lots.get(id);
    if (!lot) throw new Error("Unknown lot: " + id);
    return lot;
  }
  private position(lot: string, bin: string): Position {
    const k = key(lot, bin);
    let value = this.positions.get(k);
    if (!value) {
      this.lot(lot);
      value = { lot, bin, onHand: 0, reserved: 0 };
      this.positions.set(k, value);
    }
    return value;
  }
  private writable(lot: string, at: string) {
    const l = this.lot(lot);
    if (l.status !== "released") throw new Error("Lot is " + l.status + ": " + lot);
    if (l.expires && l.expires <= at) throw new Error("Lot expired: " + lot);
  }
  private record(
    id: string,
    at: string,
    operation: number,
    kind: string,
    p: Position,
    delta: number,
    reservedDelta = 0
  ) {
    const onHand = p.onHand + delta,
      reserved = p.reserved + reservedDelta;
    if (!Number.isSafeInteger(onHand) || !Number.isSafeInteger(reserved))
      throw new Error("Quantity exceeds safe integer range");
    if (reserved < 0 || onHand < reserved)
      throw new Error("Insufficient free stock in " + p.lot + " / " + p.bin);
    p.onHand = onHand;
    p.reserved = reserved;
    if (this.audit)
      this.rows.push({ id, at, operation, kind, lot: p.lot, bin: p.bin, delta, reservedDelta });
  }
  private pushExpiry(until: string, hold: string) {
    const heap = this.expirations;
    let i = heap.length;
    heap.push({ until, hold });
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (heap[parent].until <= until) break;
      heap[i] = heap[parent];
      i = parent;
    }
    heap[i] = { until, hold };
  }
  private advance(at: string) {
    const heap = this.expirations;
    while (heap.length && heap[0].until <= at) {
      const { until, hold } = heap[0];
      const last = heap.pop()!;
      if (heap.length) {
        let i = 0;
        while (i * 2 + 1 < heap.length) {
          let child = i * 2 + 1;
          if (child + 1 < heap.length && heap[child + 1].until < heap[child].until) child++;
          if (last.until <= heap[child].until) break;
          heap[i] = heap[child];
          i = child;
        }
        heap[i] = last;
      }
      const h = this.holds.get(hold);
      if (!h || h.until !== until) continue;
      this.record("expiry", until, -1, "expire", this.position(h.lot, h.bin), 0, -h.quantity);
      this.holds.delete(hold);
    }
    this.clock = at;
  }
  apply(tx: StockTransaction) {
    const canonical = JSON.stringify(tx);
    const replay = this.seen.get(tx.id);
    if (replay !== undefined) {
      if (replay !== canonical) throw new Error("Conflicting stock transaction: " + tx.id);
      return;
    }
    if (this.clock !== null && tx.at < this.clock)
      throw new Error("Out-of-order stock transaction: " + tx.id);
    this.advance(tx.at);
    for (const [n, op] of tx.operations.entries()) {
      try {
        this.perform(tx, n, op);
      } catch (error) {
        throw new Error(
          "Stock transaction " + tx.id + ", operation " + (n + 1) + ": " + (error as Error).message
        );
      }
    }
    this.seen.set(tx.id, canonical);
  }
  private perform(tx: StockTransaction, n: number, op: StockOperation) {
    const update = (p: Position, q: number, r = 0) =>
      this.record(tx.id, tx.at, n, op.kind, p, q, r);
    if (op.kind === "receive") {
      if (this.lots.has(op.lot)) throw new Error("Duplicate lot: " + op.lot);
      this.lots.set(op.lot, {
        id: op.lot,
        stock: op.stock,
        status: op.status,
        received: tx.at,
        expires: op.expires ?? null,
        supplier: op.supplier,
        origin: null,
      });
      update(this.position(op.lot, op.bin), op.quantity);
      return;
    }
    if (op.kind === "return") {
      const issued = this.issues.get(op.issue);
      if (!issued || issued.quantity - issued.returned < op.quantity)
        throw new Error("Return exceeds issued stock: " + op.issue);
      if (this.lots.has(op.lot)) throw new Error("Returned stock requires a new lot ID");
      const old = this.lot(issued.lot);
      this.lots.set(op.lot, {
        ...old,
        id: op.lot,
        origin: issued.lot,
        received: tx.at,
        status: "quarantine",
      });
      issued.returned += op.quantity;
      update(this.position(op.lot, op.bin), op.quantity);
      return;
    }
    const lot = this.lot(op.lot);
    if (op.kind === "grade") {
      lot.status = op.status;
      return;
    }
    const p = this.position(op.lot, op.bin);
    switch (op.kind) {
      case "move":
        if (op.to === op.bin) throw new Error("Transfer requires distinct bins");
        update(p, -op.quantity);
        update(this.position(op.lot, op.to), op.quantity);
        break;
      case "scrap":
        update(p, -op.quantity);
        break;
      case "count":
        update(p, op.observed - p.onHand);
        break;
      case "reserve": {
        this.writable(op.lot, tx.at);
        if (op.until && op.until <= tx.at) throw new Error("Reservation already expired");
        if (lot.expires && op.until && op.until > lot.expires)
          throw new Error("Reservation extends beyond lot expiry");
        const until = op.until ?? lot.expires;
        const k = key(op.lot, op.bin, op.order);
        const old = this.holds.get(k);
        if (old && old.until !== until)
          throw new Error("Existing reservation has a different deadline");
        update(p, 0, op.quantity);
        if (old) old.quantity += op.quantity;
        else {
          this.holds.set(k, {
            lot: op.lot,
            bin: op.bin,
            order: op.order,
            quantity: op.quantity,
            until,
          });
          if (until) this.pushExpiry(until, k);
        }
        break;
      }
      case "release":
      case "issue": {
        const k = key(op.lot, op.bin, op.order);
        const hold = this.holds.get(k);
        if (!hold || hold.quantity < op.quantity)
          throw new Error("Order has insufficient reserved stock: " + op.order);
        if (op.kind === "issue") {
          this.writable(op.lot, tx.at);
          if (this.issues.has(op.issue)) throw new Error("Duplicate issue ID: " + op.issue);
          this.issues.set(op.issue, {
            id: op.issue,
            lot: op.lot,
            bin: op.bin,
            order: op.order,
            quantity: op.quantity,
            returned: 0,
            at: tx.at,
          });
        }
        update(p, op.kind === "issue" ? -op.quantity : 0, -op.quantity);
        hold.quantity -= op.quantity;
        if (!hold.quantity) this.holds.delete(k);
        break;
      }
    }
  }
  snapshot(asOf?: string): StockSnapshot {
    if (asOf) this.advance(asOf);
    const lots = [...this.lots.values()].sort((a, b) => byKey(a.id, b.id));
    const balances: StockBalance[] = [...this.positions.values()]
      .map((p) => {
        const lot = this.lot(p.lot);
        const free = p.onHand - p.reserved;
        const eligible = lot.status === "released" && (!lot.expires || lot.expires > this.clock!);
        return { ...p, stock: lot.stock, free, usable: eligible ? free : 0 };
      })
      .sort((a, b) => byKey(a.stock, b.stock) || byKey(a.lot, b.lot) || byKey(a.bin, b.bin));
    const totals = new Map<string, StockSnapshot["totals"][number]>();
    for (const p of balances) {
      let t = totals.get(p.stock);
      if (!t)
        totals.set(
          p.stock,
          (t = { stock: p.stock, onHand: 0, reserved: 0, usable: 0, unavailable: 0 })
        );
      t.onHand += p.onHand;
      t.reserved += p.reserved;
      t.usable += p.usable;
      t.unavailable += p.free - p.usable;
    }
    return {
      asOf: this.clock,
      transactions: this.seen.size,
      lots,
      balances,
      totals: [...totals.values()],
      holds: [...this.holds.values()].sort(
        (a, b) => byKey(a.order, b.order) || byKey(a.lot, b.lot) || byKey(a.bin, b.bin)
      ),
      issues: [...this.issues.values()],
    };
  }
  movements() {
    return this.rows;
  }
}

function replay(input: unknown, asOf: string | undefined, audit: boolean) {
  const journal = ledger.parse(input);
  if (asOf) instant.parse(asOf);
  const state = new Inventory(audit);
  for (const tx of journal.transactions) {
    if (!asOf || tx.at <= asOf) state.apply(tx);
  }
  const snapshot = state.snapshot(asOf);
  return { snapshot, movements: state.movements() };
}
export function inventoryAt(input: unknown, asOf?: string): StockSnapshot {
  return replay(input, asOf, false).snapshot;
}
export function inventoryAudit(input: unknown, asOf?: string) {
  return replay(input, asOf, true);
}
export function appendStockTransaction(input: unknown, proposal: unknown) {
  return appendStockTransactions(input, [proposal]);
}
export function appendStockTransactions(input: unknown, proposals: readonly unknown[]) {
  const journal = ledger.parse(input);
  const state = new Inventory(false);
  const seen = new Set<string>();
  for (const tx of journal.transactions) {
    state.apply(tx);
    seen.add(tx.id);
  }
  for (const proposal of proposals) {
    const tx = transaction.parse(proposal);
    state.apply(tx);
    if (!seen.has(tx.id)) {
      journal.transactions.push(tx);
      seen.add(tx.id);
    }
  }
  if (journal.transactions.length > 100_000) throw new Error("Stock journal limit exceeded");
  return journal;
}
