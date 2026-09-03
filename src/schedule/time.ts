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
