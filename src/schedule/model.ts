import { z } from "zod";
import { calendarSchema, minuteStamp, availability, toMinute, type Span } from "./time.js";

export const identifier = z.string().min(1).max(128);
const natural = z.number().int().min(0).max(5_000_000);
const positive = natural.min(1);
export const machineSchema = z.strictObject({
  id: identifier,
  calendar: identifier,
  initialFamily: identifier.optional(),
  changeover: natural.default(0),
  transitions: z
    .array(z.strictObject({ from: identifier, to: identifier, minutes: natural }))
    .max(4096)
    .default([]),
  restartMinutes: natural.default(0),
});
const routeSchema = z.strictObject({
  machine: identifier,
  batchUnits: positive,
  batchMinutes: positive,
  setupMinutes: natural.default(0),
});
export const operationSchema = z.strictObject({
  id: identifier,
  order: identifier,
  family: identifier,
  units: positive,
  priority: z.number().int().min(-1000).max(1000).default(0),
  ready: minuteStamp.optional(),
  due: minuteStamp.optional(),
  split: z.enum(["continuous", "batches"]).default("continuous"),
  predecessors: z
    .array(z.strictObject({ operation: identifier, lagMinutes: natural.default(0) }))
    .max(10_000)
    .default([]),
  routes: z.array(routeSchema).min(1).max(256),
});
export const specSchema = z.strictObject({
  version: z.literal(1),
  start: minuteStamp,
  end: minuteStamp,
  rule: z.enum(["due-date", "shortest", "priority"]).default("due-date"),
  calendars: z
    .array(z.strictObject({ id: identifier, availability: calendarSchema }))
    .min(1)
    .max(256),
  machines: z.array(machineSchema).min(1).max(256),
  operations: z.array(operationSchema).max(20_000),
});
export type Machine = z.infer<typeof machineSchema>;
export type Operation = z.infer<typeof operationSchema>;
export type Route = Operation["routes"][number];
export interface ScheduleModel {
  start: number;
  end: number;
  rule: "due-date" | "shortest" | "priority";
  operations: Map<string, Operation>;
  machines: Map<string, Machine>;
  available: Map<string, Span[]>;
  successors: Map<string, string[]>;
}
const index = <T extends { id: string }>(items: T[], label: string) => {
  const map = new Map(items.map((i) => [i.id, i]));
  if (map.size !== items.length) throw new Error("Duplicate " + label + " ID");
  return map;
};
export function parseSchedule(input: unknown): ScheduleModel {
  const s = specSchema.parse(input);
  const start = toMinute(s.start),
    end = toMinute(s.end);
  if (end <= start || end - start > 366 * 1440)
    throw new Error("Schedule horizon must be positive and at most 366 days");
  const calendars = index(s.calendars, "calendar"),
    machines = index(s.machines, "machine"),
    operations = index(s.operations, "operation");
  const available = new Map<string, Span[]>(),
    cache = new Map<string, Span[]>();
  for (const m of s.machines) {
    const c = calendars.get(m.calendar);
    if (!c) throw new Error("Unknown machine calendar: " + m.calendar);
    if (
      new Set(m.transitions.map((t) => JSON.stringify([t.from, t.to]))).size !==
      m.transitions.length
    )
      throw new Error("Duplicate machine transition: " + m.id);
    let spans = cache.get(c.id);
    if (!spans) {
      spans = availability(c.availability, { start, end });
      cache.set(c.id, spans);
    }
    available.set(m.id, spans);
  }
  const successors = new Map(s.operations.map((op) => [op.id, [] as string[]]));
  const incoming = new Map<string, number>();
  for (const op of s.operations) {
    if (new Set(op.routes.map((r) => r.machine)).size !== op.routes.length)
      throw new Error("Repeated machine in routes: " + op.id);
    for (const r of op.routes)
      if (!machines.has(r.machine)) throw new Error("Unknown machine: " + r.machine);
    const deps = new Set(op.predecessors.map((p) => p.operation));
    if (deps.size !== op.predecessors.length) throw new Error("Duplicate predecessor: " + op.id);
    for (const dep of deps) {
      if (!operations.has(dep)) throw new Error("Unknown predecessor: " + dep);
      successors.get(dep)!.push(op.id);
    }
    incoming.set(op.id, deps.size);
  }
  const queue = s.operations.filter((op) => !op.predecessors.length).map((op) => op.id);
  for (let i = 0; i < queue.length; i++) {
    for (const next of successors.get(queue[i])!) {
      const n = incoming.get(next)! - 1;
      incoming.set(next, n);
      if (!n) queue.push(next);
    }
  }
  if (queue.length !== s.operations.length) throw new Error("Cycle among scheduling predecessors");
  return { start, end, rule: s.rule, machines, available, successors, operations };
}
export function changeTime(machine: Machine, oldFamily: string | undefined, nextFamily: string) {
  if (oldFamily === nextFamily) return 0;
  return (
    machine.transitions.find((t) => t.from === oldFamily && t.to === nextFamily)?.minutes ??
    machine.changeover
  );
}
