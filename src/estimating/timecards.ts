import { z } from "zod";
import { minuteStamp, toMinute, toStamp, union, type Span } from "../schedule/time.js";
import { stockroomId } from "../inventory/schema.js";
import { integer, ratio, sum } from "./math.js";
import type { CostLine } from "./model.js";

const money = z.number().int().min(0).max(10_000_000_000);
const allowance = z.number().int().min(0).max(10080);
const multiplier = z.number().int().min(10000).max(100000);
const employee = z.strictObject({
  id: stockroomId,
  hour: money,
  dailyAfter: allowance.default(1440),
  dailyPayBps: multiplier.default(10000),
  weeklyAfter: allowance.default(10080),
  weeklyPayBps: multiplier.default(10000),
});
const stampRange = z.strictObject({ from: minuteStamp, to: minuteStamp });
const ticket = z.strictObject({
  id: stockroomId,
  order: stockroomId,
  stage: stockroomId,
  machine: stockroomId,
  from: minuteStamp,
  to: minuteStamp,
  crew: z.array(stockroomId).max(128),
  breaks: z.array(stampRange).max(128).default([]),
});
const timeBook = z.strictObject({
  currency: z.string().regex(/^[A-Z]{3}$/),
  offsetMinutes: z.number().int().min(-840).max(840).default(0),
  weekStarts: z.number().int().min(0).max(6).default(1),
  employees: z.array(employee).max(4096),
  machines: z.array(z.strictObject({ id: stockroomId, hour: money })).max(4096),
  tickets: z.array(ticket).max(100_000),
});
interface ActiveTicket {
  ticket: z.output<typeof ticket>;
  start: number;
  end: number;
  work: Span[];
  minutes: number;
}
export interface PaySegment {
  ticket: string;
  employee: string;
  start: string;
  end: string;
  minutes: number;
  factorBps: number;
  band: "ordinary" | "daily" | "weekly";
}
function active(t: z.output<typeof ticket>): ActiveTicket {
  const start = toMinute(t.from),
    end = toMinute(t.to);
  if (end <= start || end - start > 10080)
    throw new Error("Time ticket must span at most seven days: " + t.id);
  if (new Set(t.crew).size !== t.crew.length)
    throw new Error("Repeated employee on ticket " + t.id);
  const breaks = t.breaks.map((b) => ({ start: toMinute(b.from), end: toMinute(b.to) }));
  if (breaks.some((b) => b.start < start || b.end > end || b.start >= b.end))
    throw new Error("Break outside time ticket " + t.id);
  const work: Span[] = [];
  let cursor = start;
  for (const b of union(breaks)) {
    if (b.start > cursor) work.push({ start: cursor, end: b.start });
    cursor = b.end;
  }
  if (cursor < end) work.push({ start: cursor, end });
  return { ticket: t, start, end, work, minutes: work.reduce((n, s) => n + s.end - s.start, 0) };
}
function payForEmployee(
  e: z.output<typeof employee>,
  spans: { start: number; end: number; ticket: string }[],
  offset: number,
  weekStarts: number
) {
  spans.sort((a, b) => a.start - b.start || a.end - b.end);
  const segments: PaySegment[] = [];
  const byTicket = new Map<string, { minutes: number; numerator: bigint }>();
  let priorEnd = -Infinity,
    dateKey = -Infinity,
    weekKey = -Infinity,
    dayMinutes = 0,
    weekMinutes = 0;
  for (const span of spans) {
    if (span.start < priorEnd)
      throw new Error("Employee work overlaps for " + e.id + " at " + toStamp(span.start));
    priorEnd = span.end;
    let cursor = span.start;
    while (cursor < span.end) {
      const local = cursor + offset,
        day = Math.floor(local / 1440);
      const weekday = (((day + 4) % 7) + 7) % 7; // Unix epoch began on a Thursday.
      const week = day - ((weekday - weekStarts + 7) % 7);
      if (week !== weekKey) {
        weekKey = week;
        weekMinutes = 0;
      }
      if (day !== dateKey) {
        dateKey = day;
        dayMinutes = 0;
      }
      const daily = dayMinutes >= e.dailyAfter,
        weekly = weekMinutes >= e.weeklyAfter;
      const dayFactor = daily ? e.dailyPayBps : 10000,
        weekFactor = weekly ? e.weeklyPayBps : 10000;
      const factorBps = Math.max(dayFactor, weekFactor);
      const band: PaySegment["band"] =
        factorBps === 10000 ? "ordinary" : weekFactor >= dayFactor ? "weekly" : "daily";
      const end = Math.min(
        span.end,
        (day + 1) * 1440 - offset,
        daily ? Infinity : cursor + e.dailyAfter - dayMinutes,
        weekly ? Infinity : cursor + e.weeklyAfter - weekMinutes
      );
      const minutes = end - cursor;
      segments.push({
        ticket: span.ticket,
        employee: e.id,
        start: toStamp(cursor),
        end: toStamp(end),
        minutes,
        factorBps,
        band,
      });
      const value = byTicket.get(span.ticket) ?? { minutes: 0, numerator: 0n };
      value.minutes += minutes;
      value.numerator += BigInt(minutes) * BigInt(e.hour) * BigInt(factorBps);
      byTicket.set(span.ticket, value);
      dayMinutes += minutes;
      weekMinutes += minutes;
      cursor = end;
    }
  }
  const wages = [...byTicket].map(([ticket, v]) => ({
    ticket,
    employee: e.id,
    minutes: v.minutes,
    amount: integer((v.numerator + 300000n) / 600000n),
  }));
  return { segments, wages };
}
function byId<T extends { id: string }>(rows: T[], kind: string) {
  const map = new Map(rows.map((v) => [v.id, v]));
  if (map.size !== rows.length) throw new Error("Duplicate " + kind);
  return map;
}
export function costTimecards(input: unknown) {
  const b = timeBook.parse(input);
  const employees = byId(b.employees, "employee"),
    machines = byId(b.machines, "machine");
  const unique = new Map<string, ActiveTicket>();
  for (const t of b.tickets) {
    const prior = unique.get(t.id);
    if (prior) {
      if (JSON.stringify(prior.ticket) !== JSON.stringify(t))
        throw new Error("Conflicting time ticket " + t.id);
      continue;
    }
    if (!machines.has(t.machine)) throw new Error("Unknown timecard machine " + t.machine);
    for (const e of t.crew) if (!employees.has(e)) throw new Error("Unknown employee " + e);
    unique.set(t.id, active(t));
  }
  const sorted = [...unique.values()].sort(
    (a, b) => a.start - b.start || a.end - b.end || (a.ticket.id < b.ticket.id ? -1 : 1)
  );
  const machineEnd = new Map<string, number>();
  const byEmployee = new Map<string, { start: number; end: number; ticket: string }[]>();
  const charges: (CostLine & { order: string; ticket: string })[] = [];
  for (const a of sorted) {
    const t = a.ticket,
      m = machines.get(t.machine)!;
    if (a.start < (machineEnd.get(m.id) ?? -Infinity))
      throw new Error("Overlapping machine occupancy: " + m.id);
    machineEnd.set(m.id, a.end);
    charges.push({
      order: t.order,
      ticket: t.id,
      stage: t.stage,
      resource: m.id,
      category: "machine",
      basis: "billed minute",
      units: a.minutes,
      amount: ratio(a.minutes, m.hour, 60),
    });
    for (const id of t.crew) {
      const spans = byEmployee.get(id) ?? [];
      byEmployee.set(id, spans);
      for (const piece of a.work) spans.push({ ...piece, ticket: t.id });
    }
  }
  const labor: PaySegment[] = [];
  for (const [id, spans] of byEmployee) {
    const { segments, wages } = payForEmployee(
      employees.get(id)!,
      spans,
      b.offsetMinutes,
      b.weekStarts
    );
    for (const s of segments) labor.push(s);
    for (const w of wages) {
      const t = unique.get(w.ticket)!.ticket;
      charges.push({
        order: t.order,
        ticket: t.id,
        stage: t.stage,
        resource: t.machine,
        category: "labor",
        basis: "operator minute",
        units: w.minutes,
        amount: w.amount,
      });
    }
  }
  return {
    currency: b.currency,
    tickets: unique.size,
    charges,
    labor,
    total: sum(charges.map((l) => l.amount)),
  };
}
