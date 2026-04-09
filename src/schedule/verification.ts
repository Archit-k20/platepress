import { z } from "zod";
import { parseSchedule, changeTime, identifier } from "./model.js";
import { minuteStamp, toMinute } from "./time.js";

const row = z.object({
  id: identifier,
  machine: identifier,
  start: minuteStamp,
  finish: minuteStamp,
  segments: z
    .array(
      z.object({
        kind: z.enum(["setup", "restart", "run"]),
        start: minuteStamp,
        end: minuteStamp,
        units: z.number().int().nonnegative(),
        batches: z.number().int().nonnegative(),
      })
    )
    .min(1),
});
const result = z.object({
  scheduled: z.array(row),
  unscheduled: z.array(z.object({ id: identifier })),
});
export interface ScheduleFinding {
  operation: string;
  code: string;
  detail: string;
}
export function verifySchedule(input: unknown, proposal: unknown) {
  const model = parseSchedule(input),
    s = result.parse(proposal);
  const findings: ScheduleFinding[] = [];
  const add = (operation: string, code: string, detail: string) =>
    findings.push({ operation, code, detail });
  const seen = new Set<string>(),
    completion = new Map<string, number>();
  for (const r of [...s.scheduled, ...s.unscheduled]) {
    if (!model.operations.has(r.id))
      add(r.id, "unknown", "Operation is absent from the scheduling specification");
    if (seen.has(r.id)) add(r.id, "duplicate", "Operation appears twice in result");
    seen.add(r.id);
  }
  for (const op of model.operations.values())
    if (!seen.has(op.id)) add(op.id, "absent", "Operation has no disposition");
  for (const r of s.scheduled) completion.set(r.id, toMinute(r.finish));
  const queues = new Map([...model.machines.keys()].map((id) => [id, [] as typeof s.scheduled]));
  for (const r of s.scheduled) {
    const q = queues.get(r.machine);
    if (!q) add(r.id, "machine", "Unknown assigned machine: " + r.machine);
    else q.push(r);
  }
  for (const [id, queue] of queues) {
    const machine = model.machines.get(id)!,
      spans = model.available.get(id)!;
    let availableAt = model.start,
      family = machine.initialFamily;
    for (const r of queue.sort((a, b) => (a.start < b.start ? -1 : a.start > b.start ? 1 : 0))) {
      const op = model.operations.get(r.id);
      if (!op) continue;
      const start = toMinute(r.start),
        end = toMinute(r.finish);
      if (end <= start || start < model.start || end > model.end)
        add(r.id, "horizon", "Operation falls outside the scheduling horizon");
      if (start < availableAt) add(r.id, "overlap", "Machine is occupied by a preceding operation");
      if (op.ready && start < toMinute(op.ready))
        add(r.id, "release", "Operation starts before its release");
      for (const dep of op.predecessors) {
        const t = completion.get(dep.operation);
        if (t === undefined || start < t + dep.lagMinutes)
          add(r.id, "precedence", "Unmet predecessor or lag: " + dep.operation);
      }
      const route = op.routes.find((x) => x.machine === id);
      if (!route) {
        add(r.id, "route", "Assigned machine has no route");
        continue;
      }
      if (r.segments[0].start !== r.start || r.segments.at(-1)!.end !== r.finish)
        add(r.id, "envelope", "First and last segment must anchor the operation");
      let setup = 0,
        restarts = 0,
        runs = 0,
        batches = 0,
        units = 0,
        prior = start;
      let lastKind: string | undefined;
      for (const [index, seg] of r.segments.entries()) {
        const a = toMinute(seg.start),
          b = toMinute(seg.end);
        if (b <= a || a < prior) add(r.id, "segment-order", "Overlapping or reversed segments");
        if (!spans.some((window) => a >= window.start && b <= window.end))
          add(r.id, "calendar", "Segment outside available time");
        if (seg.kind !== "run" && (seg.batches || seg.units))
          add(r.id, "setup-output", "Setup and restart cannot produce units");
        if (seg.kind === "setup") {
          if (index !== 0) add(r.id, "setup-position", "Initial setup must come first");
          setup += b - a;
        }
        if (seg.kind === "restart") {
          if (lastKind !== "run" || a <= prior || b - a !== machine.restartMinutes)
            add(r.id, "restart", "Invalid restart between run segments");
          restarts++;
        }
        if (seg.kind === "run") {
          if (lastKind === "setup" || lastKind === "restart") {
            if (a !== prior)
              add(r.id, "detached-setup", "Setup or restart must be contiguous with the run");
          } else if (lastKind === "run" && (a === prior || machine.restartMinutes > 0)) {
            add(r.id, "missing-restart", "Unexpected consecutive run segments");
          }
          if (!seg.batches || b - a !== seg.batches * route.batchMinutes)
            add(r.id, "batch-time", "Run time differs from batch count");
          const expected = Math.min(op.units - units, seg.batches * route.batchUnits);
          if (seg.units !== expected || expected <= 0)
            add(r.id, "batch-units", "Incorrect unit count for run segment");
          batches += seg.batches;
          units += seg.units;
          runs++;
        }
        prior = b;
        lastKind = seg.kind;
      }
      if (lastKind !== "run") add(r.id, "unfinished-setup", "Operation ends without a run");
      if (setup !== route.setupMinutes + changeTime(machine, family, op.family))
        add(r.id, "setup", "Incorrect initial changeover duration");
      if (units !== op.units || batches !== Math.ceil(op.units / route.batchUnits))
        add(r.id, "yield", "Scheduled yield differs from the requested units");
      if (op.split === "continuous" && runs !== 1)
        add(r.id, "split", "Continuous operation split into multiple runs");
      if (machine.restartMinutes > 0 && restarts !== runs - 1)
        add(r.id, "restart-count", "Each resumed run needs a restart");
      family = op.family;
      availableAt = Math.max(availableAt, end);
    }
  }
  return { valid: findings.length === 0, findings };
}
