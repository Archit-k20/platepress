import { parseSchedule } from "./model.js";
import { intersect, length, toMinute, toStamp, type Span } from "./time.js";
import { scheduleOrders, type ScheduleResult } from "./engine.js";

export function machineLoad(input: unknown, periodMinutes = 1440) {
  if (!Number.isInteger(periodMinutes) || periodMinutes < 15 || periodMinutes > 31 * 1440)
    throw new Error("Load buckets must be 15 minutes to 31 days");
  const model = parseSchedule(input),
    schedule = scheduleOrders(input);
  const rows: {
    machine: string;
    start: string;
    end: string;
    available: number;
    setup: number;
    run: number;
    idle: number;
    utilization: number | null;
  }[] = [];
  const segments = new Map(
    [...model.machines.keys()].map((id) => [id, [] as (Span & { setup: boolean })[]])
  );
  for (const op of schedule.scheduled) {
    const list = segments.get(op.machine)!;
    for (const s of op.segments)
      list.push({ start: toMinute(s.start), end: toMinute(s.end), setup: s.kind !== "run" });
  }
  for (const [machine, open] of model.available) {
    const work = segments.get(machine)!;
    let i = 0,
      j = 0;
    for (let start = model.start; start < model.end; start += periodMinutes) {
      const end = Math.min(model.end, start + periodMinutes),
        bucket = { start, end };
      let available = 0,
        setup = 0,
        run = 0;
      while (i < open.length && open[i].end <= start) i++;
      while (j < work.length && work[j].end <= start) j++;
      for (let k = i; k < open.length && open[k].start < end; k++) {
        const overlap = intersect(open[k], bucket);
        if (overlap) available += length(overlap);
      }
      for (let k = j; k < work.length && work[k].start < end; k++) {
        const overlap = intersect(work[k], bucket);
        if (overlap) {
          if (work[k].setup) setup += length(overlap);
          else run += length(overlap);
        }
      }
      rows.push({
        machine,
        start: toStamp(start),
        end: toStamp(end),
        available,
        setup,
        run,
        idle: available - setup - run,
        utilization: available ? (setup + run) / available : null,
      });
    }
  }
  return rows;
}

export function scheduleChanges(before: ScheduleResult, after: ScheduleResult) {
  const old = new Map(before.scheduled.map((o) => [o.id, o])),
    next = new Map(after.scheduled.map((o) => [o.id, o]));
  const prevBlocked = new Set(before.unscheduled.map((o) => o.id)),
    nowBlocked = new Set(after.unscheduled.map((o) => o.id));
  const ids = [...new Set([...old.keys(), ...prevBlocked, ...next.keys(), ...nowBlocked])].sort();
  return ids.flatMap((id) => {
    const a = old.get(id),
      b = next.get(id);
    const oldStatus = a ? "scheduled" : prevBlocked.has(id) ? "blocked" : "absent";
    const newStatus = b ? "scheduled" : nowBlocked.has(id) ? "blocked" : "absent";
    if (
      oldStatus === newStatus &&
      (!a ||
        !b ||
        (a.machine === b.machine &&
          a.start === b.start &&
          a.finish === b.finish &&
          a.setupMinutes === b.setupMinutes &&
          a.runMinutes === b.runMinutes &&
          a.tardyMinutes === b.tardyMinutes))
    )
      return [];
    return [
      {
        id,
        before: oldStatus,
        after: newStatus,
        oldMachine: a?.machine ?? null,
        newMachine: b?.machine ?? null,
        startShift: a && b ? toMinute(b.start) - toMinute(a.start) : null,
        finishShift: a && b ? toMinute(b.finish) - toMinute(a.finish) : null,
        setupShift: a && b ? b.setupMinutes - a.setupMinutes : null,
      },
    ];
  });
}
function escapeField(s: string) {
  return /[",\r\n]/.test(s) ? '"' + s.replaceAll('"', '""') + '"' : s;
}
export function scheduleCsv(schedule: ScheduleResult) {
  const rows = [
    [
      "machine",
      "operation",
      "order",
      "family",
      "segment",
      "start_utc",
      "end_utc",
      "minutes",
      "batches",
      "units",
    ],
  ];
  for (const op of [...schedule.scheduled].sort(
    (a, b) => a.machine.localeCompare(b.machine, "en") || a.start.localeCompare(b.start, "en")
  )) {
    for (const s of op.segments)
      rows.push([
        op.machine,
        op.id,
        op.order,
        op.family,
        s.kind,
        s.start,
        s.end,
        String(toMinute(s.end) - toMinute(s.start)),
        String(s.batches),
        String(s.units),
      ]);
  }
  return rows.map((row) => row.map(escapeField).join(",")).join("\r\n") + "\r\n";
}
