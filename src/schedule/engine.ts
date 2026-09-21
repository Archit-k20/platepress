import { parseSchedule, type Operation } from "./model.js";
import { placeOperation, type Placement } from "./place.js";
import { toStamp, toMinute, length } from "./time.js";

export interface ScheduledOperation {
  id: string;
  order: string;
  family: string;
  machine: string;
  ready: string;
  start: string;
  finish: string;
  due: string | null;
  tardyMinutes: number;
  setupMinutes: number;
  runMinutes: number;
  waitMinutes: number;
  segments: {
    kind: "setup" | "run" | "restart";
    start: string;
    end: string;
    batches: number;
    units: number;
  }[];
}
export interface ScheduleResult {
  start: string;
  end: string;
  scheduled: ScheduledOperation[];
  unscheduled: { id: string; reason: "capacity" | "predecessor"; blockedBy: string[] }[];
  machines: {
    machine: string;
    availableMinutes: number;
    busyMinutes: number;
    idleMinutes: number;
    setupMinutes: number;
    runMinutes: number;
  }[];
  orders: { order: string; complete: boolean; finish: string | null; lateOperations: number }[];
}

function priority(op: Operation, rule: "due-date" | "shortest" | "priority") {
  const due = op.due ? toMinute(op.due) : Infinity;
  const duration = Math.min(
    ...op.routes.map((r) => r.setupMinutes + Math.ceil(op.units / r.batchUnits) * r.batchMinutes)
  );
  switch (rule) {
    case "due-date":
      return [due, -op.priority, duration];
    case "priority":
      return [-op.priority, due, duration];
    case "shortest":
      return [duration, due, -op.priority];
  }
}
function compareKeys(x: number[], y: number[]) {
  for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return x[i] < y[i] ? -1 : 1;
  return 0;
}

// A priority queue of precedence-eligible operations. Machine queues grow at
// their tails so a later scheduling decision cannot change an earlier setup.
class ReadyQueue {
  private items: Operation[] = [];
  constructor(private compare: (a: Operation, b: Operation) => number) {}
  push(item: Operation) {
    let i = this.items.length;
    this.items.push(item);
    while (i) {
      const parent = (i - 1) >> 1;
      if (this.compare(item, this.items[parent]) >= 0) break;
      this.items[i] = this.items[parent];
      i = parent;
    }
    this.items[i] = item;
  }
  pop() {
    if (!this.items.length) return undefined;
    const first = this.items[0],
      last = this.items.pop()!;
    if (this.items.length) {
      let i = 0;
      while (i * 2 + 1 < this.items.length) {
        let c = i * 2 + 1;
        if (c + 1 < this.items.length && this.compare(this.items[c + 1], this.items[c]) < 0) c++;
        if (this.compare(last, this.items[c]) <= 0) break;
        this.items[i] = this.items[c];
        i = c;
      }
      this.items[i] = last;
    }
    return first;
  }
}

export function scheduleOrders(input: unknown): ScheduleResult {
  const model = parseSchedule(input);
  const priorities = new Map(
    [...model.operations.values()].map((op) => [op.id, priority(op, model.rule)])
  );
  const ready = new ReadyQueue(
    (a, b) =>
      compareKeys(priorities.get(a.id)!, priorities.get(b.id)!) ||
      (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)
  );
  const dependencies = new Map<string, number>(),
    finished = new Map<string, number>();
  const states = new Map(
    [...model.machines.values()].map((m) => [
      m.id,
      { end: model.start, family: m.initialFamily, setup: 0, run: 0 },
    ])
  );
  const scheduled: ScheduledOperation[] = [],
    unscheduled: ScheduleResult["unscheduled"] = [];
  for (const op of model.operations.values()) {
    dependencies.set(op.id, op.predecessors.length);
    if (!op.predecessors.length) ready.push(op);
  }
  for (let op = ready.pop(); op; op = ready.pop()) {
    const blockedBy = op.predecessors
      .filter((d) => !finished.has(d.operation))
      .map((d) => d.operation);
    if (blockedBy.length) unscheduled.push({ id: op.id, reason: "predecessor", blockedBy });
    else {
      let earliest = Math.max(model.start, op.ready ? toMinute(op.ready) : model.start);
      for (const dep of op.predecessors)
        earliest = Math.max(earliest, finished.get(dep.operation)! + dep.lagMinutes);
      let best: Placement | null = null;
      for (const route of op.routes) {
        const state = states.get(route.machine)!;
        const p = placeOperation(
          op,
          route,
          model.machines.get(route.machine)!,
          model.available.get(route.machine)!,
          Math.max(state.end, earliest),
          state.family
        );
        if (
          p &&
          (!best ||
            p.end < best.end ||
            (p.end === best.end &&
              (p.setupMinutes < best.setupMinutes ||
                (p.setupMinutes === best.setupMinutes && p.machine < best.machine))))
        )
          best = p;
      }
      if (!best) unscheduled.push({ id: op.id, reason: "capacity", blockedBy: [] });
      else {
        const state = states.get(best.machine)!;
        state.end = best.end;
        state.family = op.family;
        state.setup += best.setupMinutes;
        state.run += best.runMinutes;
        finished.set(op.id, best.end);
        scheduled.push({
          id: op.id,
          order: op.order,
          family: op.family,
          machine: best.machine,
          ready: toStamp(earliest),
          start: toStamp(best.start),
          finish: toStamp(best.end),
          due: op.due ?? null,
          tardyMinutes: op.due ? Math.max(0, best.end - toMinute(op.due)) : 0,
          setupMinutes: best.setupMinutes,
          runMinutes: best.runMinutes,
          waitMinutes: best.start - earliest,
          segments: best.segments.map((s) => ({
            ...s,
            start: toStamp(s.start),
            end: toStamp(s.end),
          })),
        });
      }
    }
    for (const id of model.successors.get(op.id)!) {
      const n = dependencies.get(id)! - 1;
      dependencies.set(id, n);
      if (n === 0) ready.push(model.operations.get(id)!);
    }
  }
  const machines = [...states].map(([machine, state]) => {
    const availableMinutes = model.available.get(machine)!.reduce((sum, s) => sum + length(s), 0);
    const busyMinutes = state.setup + state.run;
    return {
      machine,
      availableMinutes,
      busyMinutes,
      idleMinutes: availableMinutes - busyMinutes,
      setupMinutes: state.setup,
      runMinutes: state.run,
    };
  });
  const orders = new Map<string, ScheduleResult["orders"][number]>();
  for (const op of model.operations.values()) {
    let order = orders.get(op.order);
    if (!order)
      orders.set(
        op.order,
        (order = { order: op.order, complete: true, finish: null, lateOperations: 0 })
      );
    const end = finished.get(op.id);
    if (end === undefined) {
      order.complete = false;
      continue;
    }
    const finish = toStamp(end);
    if (!order.finish || finish > order.finish) order.finish = finish;
    if (op.due && finish > op.due) order.lateOperations++;
  }
  for (const o of orders.values()) if (!o.complete) o.finish = null;
  return {
    start: toStamp(model.start),
    end: toStamp(model.end),
    scheduled,
    unscheduled,
    machines,
    orders: [...orders.values()],
  };
}
