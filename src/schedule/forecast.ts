import { z } from "zod";
import { specSchema, identifier, type Operation } from "./model.js";
import { datedSpan, minuteStamp, toMinute, toStamp } from "./time.js";
import { shopActuals } from "./execution.js";
import { scheduleOrders } from "./engine.js";

const impact = z.strictObject({
  asOf: minuteStamp,
  end: minuteStamp.optional(),
  outages: z
    .array(z.strictObject({ machine: identifier, window: datedSpan, reason: z.string().min(1) }))
    .max(4096)
    .default([]),
  release: z
    .array(z.strictObject({ operation: identifier, at: minuteStamp, reason: z.string().min(1) }))
    .max(20000)
    .default([]),
  rule: z.enum(["due-date", "shortest", "priority"]).optional(),
});
export function recoverSchedule(input: unknown, log: unknown, change: unknown) {
  const source = specSchema.parse(input),
    c = impact.parse(change);
  const end = c.end ?? source.end;
  if (c.asOf < source.start || c.asOf >= end || toMinute(end) - toMinute(c.asOf) > 366 * 1440)
    throw new Error("Invalid recovery horizon");
  const actual = shopActuals(source, log, c.asOf);
  const states = new Map(actual.operations.map((o) => [o.operation, o]));
  const clocks = new Map(actual.machines.map((m) => [m.machine, m]));
  const priorCalendars = new Map(source.calendars.map((cal) => [cal.id, cal]));
  const closures = new Map(source.machines.map((m) => [m.id, [] as z.output<typeof datedSpan>[]]));
  for (const o of c.outages) {
    const windows = closures.get(o.machine);
    if (!windows) throw new Error("Outage names unknown machine " + o.machine);
    windows.push(o.window);
  }
  const release = new Map<string, string>();
  for (const hold of c.release) {
    const st = states.get(hold.operation);
    if (!st || st.completed)
      throw new Error("Hold names completed or missing work " + hold.operation);
    if ((release.get(hold.operation) ?? "") < hold.at) release.set(hold.operation, hold.at);
  }
  const calendars = source.machines.map((m, i) => {
    const original = priorCalendars.get(m.calendar)!.availability;
    return {
      id: "forecast-" + i,
      availability: { ...original, closures: [...original.closures, ...closures.get(m.id)!] },
    };
  });
  const machines = source.machines.map((m, i) => ({
    ...m,
    calendar: calendars[i].id,
    initialFamily: clocks.get(m.id)!.lastFamily ?? undefined,
  }));
  const operations: Operation[] = [];
  for (const op of source.operations) {
    const s = states.get(op.id)!;
    if (!s.remaining) continue;
    const predecessors: Operation["predecessors"] = [];
    let ready = Math.max(
      toMinute(c.asOf),
      toMinute(op.ready ?? c.asOf),
      toMinute(release.get(op.id) ?? c.asOf)
    );
    for (const d of op.predecessors) {
      const done = states.get(d.operation)!.completed;
      if (done) ready = Math.max(ready, toMinute(done) + d.lagMinutes);
      else predecessors.push(d);
    }
    operations.push({ ...op, units: s.remaining, ready: toStamp(ready), predecessors });
  }
  const specification = {
    ...source,
    start: c.asOf,
    end,
    rule: c.rule ?? source.rule,
    calendars,
    machines,
    operations,
  };
  const forecast = scheduleOrders(specification),
    prior = scheduleOrders(source);
  const planned = new Map(prior.scheduled.map((o) => [o.id, o])),
    future = new Map(forecast.scheduled.map((o) => [o.id, o]));
  const progress = actual.operations.map((a) => {
    const old = planned.get(a.operation),
      next = future.get(a.operation);
    const finish = a.completed ?? next?.finish ?? null;
    return {
      operation: a.operation,
      order: a.order,
      done: a.good,
      remaining: a.remaining,
      previousFinish: old?.finish ?? null,
      forecastFinish: finish,
      deltaMinutes: old && finish ? toMinute(finish) - toMinute(old.finish) : null,
      state: a.completed ? "finished" : next ? "scheduled" : "unplaced",
    };
  });
  return { asOf: c.asOf, actual, specification, forecast, progress };
}
