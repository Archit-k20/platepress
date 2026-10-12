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
function applyScenario(input: unknown, c: z.output<typeof scenario>) {
  const s = specSchema.parse(input);
  const calendars = new Map(s.calendars.map((c) => [c.id, c]));
  const perMachine = s.machines.map((m, i) => ({
    id: "scenario-" + i,
    availability: structuredClone(calendars.get(m.calendar)!.availability),
  }));
  const machines = new Map(s.machines.map((m, i) => [m.id, i]));
  const knownOrders = new Set(s.operations.map((o) => o.order));
  for (const change of c.changes) {
    if (change.kind === "rule") {
      s.rule = change.rule;
      continue;
    }
    if (change.kind === "release") {
      if (!knownOrders.has(change.order))
        throw new Error("Scenario names unknown order " + change.order);
      for (const op of s.operations)
        if (op.order === change.order && (!op.ready || op.ready < change.at)) op.ready = change.at;
      continue;
    }
    const idx = machines.get(change.machine);
    if (idx === undefined) throw new Error("Scenario names unknown machine " + change.machine);
    const cal = perMachine[idx].availability;
    if (change.kind === "opening") cal.openings.push(change.window);
    else if (change.kind === "outage") cal.closures.push(change.window);
    else {
      for (const op of s.operations)
        for (const r of op.routes) {
          if (r.machine === change.machine)
            r.batchMinutes = Math.max(
              1,
              Math.ceil((r.batchMinutes * change.denominator) / change.numerator)
            );
        }
    }
  }
  return {
    ...s,
    calendars: perMachine,
    machines: s.machines.map((m, i) => ({ ...m, calendar: perMachine[i].id })),
  };
}
function metrics(result: ReturnType<typeof scheduleOrders>) {
  const completed = result.orders.filter((o) => o.complete);
  const final = completed.reduce((time, o) => (o.finish! > time ? o.finish! : time), "");
  return {
    unplaced: result.unscheduled.length,
    unfinishedOrders: result.orders.length - completed.length,
    lateOperations: result.scheduled.filter((o) => o.tardyMinutes > 0).length,
    tardyMinutes: result.scheduled.reduce((n, o) => n + o.tardyMinutes, 0),
    elapsedMinutes: final ? toMinute(final) - toMinute(result.start) : 0,
    setupMinutes: result.machines.reduce((n, m) => n + m.setupMinutes, 0),
  };
}
export function compareCapacity(input: unknown, alternatives: unknown) {
  parseSchedule(input);
  const cases = z.array(scenario).min(1).max(256).parse(alternatives);
  if (new Set(cases.map((s) => s.id)).size !== cases.length)
    throw new Error("Repeated capacity scenario");
  const baseline = scheduleOrders(input),
    base = metrics(baseline);
  const old = new Map(baseline.scheduled.map((o) => [o.id, o]));
  const options = cases.map((c) => {
    const r = scheduleOrders(applyScenario(input, c)),
      summary = metrics(r);
    const newIds = new Set(r.scheduled.map((o) => o.id));
    const moved = r.scheduled
      .filter(
        (o) =>
          old.get(o.id)?.machine !== o.machine ||
          old.get(o.id)?.start !== o.start ||
          old.get(o.id)?.finish !== o.finish
      )
      .map((o) => ({
        operation: o.id,
        prior: old.get(o.id)?.finish ?? null,
        finish: o.finish,
        machine: o.machine,
      }));
    return {
      id: c.id,
      ...summary,
      deltaTardy: summary.tardyMinutes - base.tardyMinutes,
      deltaSetup: summary.setupMinutes - base.setupMinutes,
      newlyScheduled: r.scheduled.filter((o) => !old.has(o.id)).map((o) => o.id),
      displaced: [...old.keys()].filter((id) => !newIds.has(id)),
      moved,
    };
  });
  options.sort(
    (a, b) =>
      a.unfinishedOrders - b.unfinishedOrders ||
      a.unplaced - b.unplaced ||
      a.tardyMinutes - b.tardyMinutes ||
      a.elapsedMinutes - b.elapsedMinutes ||
      a.setupMinutes - b.setupMinutes ||
      (a.id < b.id ? -1 : 1)
  );
  return { baseline: base, options };
}
