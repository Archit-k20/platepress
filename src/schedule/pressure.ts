import { scheduleOrders } from "./engine.js";
import { parseSchedule, specSchema, identifier } from "./model.js";
import { minuteStamp, datedSpan, toMinute } from "./time.js";
import { z } from "zod";

interface Constraint {
  before: string;
  after: string;
  reason: "machine" | "predecessor";
  lag: number;
  gap: number;
}
export function schedulePressure(input: unknown) {
  const model = parseSchedule(input),
    result = scheduleOrders(input);
  const ops = new Map(result.scheduled.map((o) => [o.id, o]));
  const following = new Map(result.scheduled.map((o) => [o.id, [] as Constraint[]]));
  const before = new Map(result.scheduled.map((o) => [o.id, [] as Constraint[]]));
  const machines = new Map<string, string[]>();
  const edge = (a: string, b: string, reason: Constraint["reason"], lag: number) => {
    const from = ops.get(a)!,
      to = ops.get(b)!;
    const e = {
      before: a,
      after: b,
      reason,
      lag,
      gap: toMinute(to.start) - toMinute(from.finish) - lag,
    };
    following.get(a)!.push(e);
    before.get(b)!.push(e);
  };
  const ordered = [...result.scheduled].sort((a, b) =>
    a.start < b.start ? -1 : a.start > b.start ? 1 : a.id < b.id ? -1 : 1
  );
  for (const op of ordered) {
    const queue = machines.get(op.machine) ?? [];
    machines.set(op.machine, queue);
    const last = queue.at(-1);
    if (last) edge(last, op.id, "machine", 0);
    queue.push(op.id);
    for (const d of model.operations.get(op.id)!.predecessors)
      edge(d.operation, op.id, "predecessor", d.lagMinutes);
  }
  type Timing = {
    operation: string;
    order: string;
    machine: string;
    slackMinutes: number;
    controlledBy: string | null;
    constraint: "horizon" | "due" | "machine" | "predecessor";
    tightInputs: Constraint[];
  };
  const timings = new Map<string, Timing>();
  // Shifting complete operation envelopes preserves the existing dispatch order.
  // This elapsed-time bound deliberately does not assume a later shift is open.
  for (let i = ordered.length - 1; i >= 0; i--) {
    const o = ordered[i],
      end = toMinute(o.finish),
      due = o.due ? toMinute(o.due) : Infinity;
    let slack = Math.min(model.end, due) - end,
      controlledBy: string | null = null;
    let reason: Timing["constraint"] = due <= model.end ? "due" : "horizon";
    for (const e of following.get(o.id)!) {
      const bound = e.gap + timings.get(e.after)!.slackMinutes;
      if (bound < slack || (bound === slack && controlledBy !== null && e.after < controlledBy)) {
        slack = bound;
        controlledBy = e.after;
        reason = e.reason;
      }
    }
    timings.set(o.id, {
      operation: o.id,
      order: o.order,
      machine: o.machine,
      slackMinutes: slack,
      controlledBy,
      constraint: reason,
      tightInputs: before.get(o.id)!.filter((e) => !e.gap),
    });
  }
  const list = [...timings.values()].sort(
    (a, b) =>
      a.slackMinutes - b.slackMinutes ||
      (ops.get(a.operation)!.start < ops.get(b.operation)!.start
        ? -1
        : ops.get(a.operation)!.start > ops.get(b.operation)!.start
          ? 1
          : a.operation < b.operation
            ? -1
            : 1)
  );
  const chain: string[] = [];
  let next: string | null = list.length ? list[0].operation : null;
  while (next) {
    chain.push(next);
    next = timings.get(next)!.controlledBy;
  }
  return {
    unscheduled: result.unscheduled,
    leastSlack: list[0]?.slackMinutes ?? null,
    chain,
    operations: list,
  };
}
const adjustment = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("opening"), machine: identifier, window: datedSpan }),
  z.strictObject({ kind: z.literal("outage"), machine: identifier, window: datedSpan }),
  z.strictObject({
    kind: z.literal("speed"),
    machine: identifier,
    numerator: z.number().int().min(1).max(10_000),
    denominator: z.number().int().min(1).max(10_000),
  }),
  z.strictObject({ kind: z.literal("release"), order: identifier, at: minuteStamp }),
  z.strictObject({ kind: z.literal("rule"), rule: z.enum(["due-date", "shortest", "priority"]) }),
]);
const scenario = z.strictObject({ id: identifier, changes: z.array(adjustment).min(1).max(128) });
