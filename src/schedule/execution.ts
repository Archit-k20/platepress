import { z } from "zod";
import { identifier, parseSchedule, type ScheduleModel } from "./model.js";
import { intersect, minuteStamp, toMinute, type Span } from "./time.js";

const natural = z.number().int().min(0).max(5_000_000);
const work = z.strictObject({
  operation: identifier,
  machine: identifier,
  start: minuteStamp,
  end: minuteStamp,
  good: natural,
  scrap: natural,
  setupMinutes: natural.default(0),
  crew: z.array(identifier).max(128).default([]),
});
const entry = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("book"), id: identifier, recorded: minuteStamp, work }),
  z.strictObject({
    kind: z.literal("void"),
    id: identifier,
    recorded: minuteStamp,
    target: identifier,
    reason: z.string().min(1),
  }),
]);
const journal = z.strictObject({ version: z.literal(1), entries: z.array(entry).max(100_000) });
export interface WorkEntry extends z.output<typeof work> {
  id: string;
  recorded: string;
}
export interface OperationActual {
  operation: string;
  order: string;
  required: number;
  good: number;
  scrap: number;
  remaining: number;
  setupMinutes: number;
  runMinutes: number;
  first: string | null;
  latest: string | null;
  completed: string | null;
}
export interface MachineTotals {
  machine: string;
  operatingMinutes: number;
  setupMinutes: number;
  outsideMinutes: number;
  good: number;
  scrap: number;
  lastOperation: string | null;
  lastFamily: string | null;
}
function accepted(input: unknown, asOf: string) {
  const j = journal.parse(input),
    seen = new Map<string, string>(),
    booked = new Map<string, WorkEntry>();
  const removed = new Set<string>();
  let recorded = "";
  for (const e of j.entries) {
    if (e.recorded > asOf) continue;
    const value = JSON.stringify(e);
    if (seen.get(e.id) === value) continue;
    if (seen.has(e.id)) throw new Error("Conflicting shop ticket ID " + e.id);
    if (e.recorded < recorded) throw new Error("Shop tickets must follow recording order");
    recorded = e.recorded;
    seen.set(e.id, value);
    if (e.kind === "void") {
      if (!booked.has(e.target) || removed.has(e.target))
        throw new Error("Cannot void missing or voided shop ticket " + e.target);
      removed.add(e.target);
      continue;
    }
    if (e.work.end > e.recorded || e.work.end <= e.work.start)
      throw new Error("Shop ticket must describe a completed interval " + e.id);
    if (e.work.setupMinutes > toMinute(e.work.end) - toMinute(e.work.start))
      throw new Error("Setup exceeds ticket duration " + e.id);
    if (new Set(e.work.crew).size !== e.work.crew.length)
      throw new Error("Repeated shop ticket employee " + e.id);
    booked.set(e.id, { id: e.id, recorded: e.recorded, ...e.work });
  }
  return {
    events: seen.size,
    voided: [...removed],
    tickets: [...booked.values()]
      .filter((t) => !removed.has(t.id))
      .sort((a, b) => (a.start < b.start ? -1 : a.start > b.start ? 1 : a.id < b.id ? -1 : 1)),
  };
}
// The calendar spans are sorted and disjoint. Binary search avoids rescanning
// an entire year's shifts each time another shop traveler is posted.
function productiveMinutes(windows: Span[], work: Span) {
  let lo = 0,
    hi = windows.length;
  while (lo < hi) {
    const m = (lo + hi) >> 1;
    if (windows[m].end <= work.start) lo = m + 1;
    else hi = m;
  }
  let minutes = 0;
  for (let i = lo; i < windows.length && windows[i].start < work.end; i++) {
    const p = intersect(windows[i], work);
    if (p) minutes += p.end - p.start;
  }
  return minutes;
}
export function shopActuals(input: unknown, log: unknown, asOf: string) {
  minuteStamp.parse(asOf);
  const model = parseSchedule(input);
  return collectActuals(model, log, asOf);
}
function collectActuals(model: ScheduleModel, log: unknown, asOf: string) {
  const j = accepted(log, asOf);
  const operations = new Map<string, OperationActual>(),
    machines = new Map<string, MachineTotals>();
  for (const op of model.operations.values())
    operations.set(op.id, {
      operation: op.id,
      order: op.order,
      required: op.units,
      good: 0,
      scrap: 0,
      remaining: op.units,
      setupMinutes: 0,
      runMinutes: 0,
      first: null,
      latest: null,
      completed: null,
    });
  for (const m of model.machines.values())
    machines.set(m.id, {
      machine: m.id,
      operatingMinutes: 0,
      setupMinutes: 0,
      outsideMinutes: 0,
      good: 0,
      scrap: 0,
      lastFamily: m.initialFamily ?? null,
      lastOperation: null,
    });
  const ends = new Map<string, string>();
  for (const w of j.tickets) {
    const op = model.operations.get(w.operation),
      machine = machines.get(w.machine);
    if (!op || !machine || !op.routes.some((r) => r.machine === w.machine))
      throw new Error("Shop ticket names unavailable operation or route " + w.id);
    const start = toMinute(w.start),
      end = toMinute(w.end),
      span = end - start;
    if (start < model.start || end > model.end)
      throw new Error("Shop ticket outside program horizon " + w.id);
    if (op.ready && w.start < op.ready)
      throw new Error("Shop ticket precedes operation release " + w.id);
    for (const d of op.predecessors) {
      const recorded = operations.get(d.operation)!.completed;
      if (!recorded || start < toMinute(recorded) + d.lagMinutes)
        throw new Error("Shop ticket precedes completed predecessor " + d.operation);
    }
    const a = operations.get(op.id)!;
    if (a.completed || w.good > a.remaining)
      throw new Error("Shop ticket exceeds outstanding work " + w.id);
    if ((w.good || w.scrap) && span === w.setupMinutes)
      throw new Error("Setup-only ticket cannot produce units");
    const keys = [
      ["operation", op.id],
      ["machine", w.machine],
      ...w.crew.map((c) => ["crew", c]),
    ].map((k) => JSON.stringify(k));
    for (const key of keys) {
      if ((ends.get(key) ?? "") > w.start) throw new Error("Overlapping shop tickets for " + key);
      ends.set(key, w.end);
    }
    a.first ??= w.start;
    a.latest = w.end;
    a.good += w.good;
    a.remaining -= w.good;
    a.scrap += w.scrap;
    a.setupMinutes += w.setupMinutes;
    a.runMinutes += span - w.setupMinutes;
    if (!a.remaining) a.completed = w.end;
    machine.operatingMinutes += span - w.setupMinutes;
    machine.setupMinutes += w.setupMinutes;
    machine.good += w.good;
    machine.scrap += w.scrap;
    machine.outsideMinutes +=
      span - productiveMinutes(model.available.get(w.machine)!, { start, end });
    machine.lastOperation = op.id;
    machine.lastFamily = op.family;
  }
  return {
    asOf,
    events: j.events,
    voided: j.voided,
    tickets: j.tickets,
    operations: [...operations.values()],
    machines: [...machines.values()],
  };
}
export function payrollTickets(input: unknown, log: unknown, asOf: string) {
  const a = shopActuals(input, log, asOf),
    ops = new Map(a.operations.map((o) => [o.operation, o]));
  return a.tickets.map((t) => ({
    id: t.id,
    order: ops.get(t.operation)!.order,
    stage: t.operation,
    machine: t.machine,
    from: t.start,
    to: t.end,
    crew: t.crew,
    breaks: [],
  }));
}
