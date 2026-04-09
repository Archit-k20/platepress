import { z } from "zod";

export const minuteStamp = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}Z$/)
  .refine(
    (v) => Number.isFinite(Date.parse(v)) && new Date(v).toISOString().slice(0, 16) + "Z" === v,
    "Expected a valid UTC minute"
  );
export const localClock = z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/);
export const endClock = z.union([localClock, z.literal("24:00")]);
export const toMinute = (time: string) => Date.parse(minuteStamp.parse(time)) / 60_000;
export const toStamp = (minute: number) =>
  new Date(minute * 60_000).toISOString().slice(0, 16) + "Z";
export function clockOffset(clock: string) {
  const [h, m] = clock.split(":").map(Number);
  return h * 60 + m;
}
export interface Span {
  start: number;
  end: number;
}
export const length = (span: Span) => span.end - span.start;
export function intersect(a: Span, b: Span): Span | null {
  const start = Math.max(a.start, b.start),
    end = Math.min(a.end, b.end);
  return start < end ? { start, end } : null;
}
export function union(input: Span[]): Span[] {
  const sorted = input
    .filter((s) => s.start < s.end)
    .map((s) => ({ ...s }))
    .sort((a, b) => a.start - b.start || a.end - b.end);
  const out: Span[] = [];
  for (const span of sorted) {
    const last = out.at(-1);
    if (last && last.end >= span.start) last.end = Math.max(last.end, span.end);
    else out.push(span);
  }
  return out;
}
export function subtract(input: Span[], unavailable: Span[]): Span[] {
  const free = union(input),
    blocked = union(unavailable),
    pieces: Span[] = [];
  let b = 0;
  for (const span of free) {
    let cursor = span.start;
    while (b < blocked.length && blocked[b].end <= cursor) b++;
    for (let i = b; i < blocked.length && blocked[i].start < span.end; i++) {
      const block = blocked[i];
      if (block.start > cursor) pieces.push({ start: cursor, end: block.start });
      cursor = Math.max(block.end, cursor);
      if (cursor >= span.end) break;
    }
    if (cursor < span.end) pieces.push({ start: cursor, end: span.end });
  }
  return pieces;
}

export const shiftSchema = z.strictObject({
  weekdays: z.array(z.number().int().min(1).max(7)).min(1).max(7),
  start: localClock,
  end: endClock,
});
export const datedSpan = z
  .strictObject({ start: minuteStamp, end: minuteStamp })
  .refine((s) => s.start < s.end, "End must follow start");
export const calendarSchema = z.strictObject({
  week: z.array(shiftSchema).max(80),
  openings: z.array(datedSpan).max(4096).default([]),
  closures: z.array(datedSpan).max(4096).default([]),
});
export type Calendar = z.infer<typeof calendarSchema>;
export function availability(calendar: Calendar, horizon: Span) {
  const open: Span[] = calendar.openings.map((s) => ({
    start: toMinute(s.start),
    end: toMinute(s.end),
  }));
  // Begin one day earlier to include the end of an overnight shift already in progress.
  const first = Math.floor(horizon.start / 1440) * 1440 - 1440;
  for (let day = first; day < horizon.end; day += 1440) {
    const weekday = new Date(day * 60_000).getUTCDay() || 7;
    for (const shift of calendar.week) {
      if (!shift.weekdays.includes(weekday)) continue;
      const from = clockOffset(shift.start),
        to = clockOffset(shift.end);
      if (from === to)
        throw new Error("Ambiguous zero-length shift; use 00:00–24:00 for a full day");
      open.push({ start: day + from, end: day + to + (to < from ? 1440 : 0) });
    }
  }
  const clipped = open.map((s) => intersect(s, horizon)).filter((s): s is Span => s !== null);
  return subtract(
    clipped,
    calendar.closures.map((s) => ({ start: toMinute(s.start), end: toMinute(s.end) }))
  );
}
