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
