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
