import { expect, it } from "vitest";
import { schedule, planJob } from "../src/index.js";
import { job } from "./jobs.js";
const at = (t: string) => "2026-11-20T" + t + "Z";
const route = (machine = "press", extra = {}) => ({
  machine,
  batchUnits: 10,
  batchMinutes: 5,
  ...extra,
});
const op = (id: string, extra = {}) => ({
  id,
  order: "catalogue",
  family: "text",
  units: 40,
  routes: [route()],
  ...extra,
});
function factory(ops: unknown[], overrides = {}) {
  return {
    version: 1,
    start: at("08:00"),
    end: at("14:00"),
    calendars: [
      {
        id: "day",
        availability: {
          week: [{ weekdays: [5], start: "08:00", end: "14:00" }],
          closures: [{ start: at("09:00"), end: at("09:30") }],
        },
      },
    ],
    machines: [{ id: "press", calendar: "day", changeover: 5, restartMinutes: 3 }],
    operations: ops,
    ...overrides,
  };
}
it("places complete batches through breaks, paying restart time and the final partial batch", () => {
  const spec = factory([op("A", { units: 133, split: "batches" })]);
  const result = schedule.scheduleOrders(spec);
  expect(result.scheduled[0]).toMatchObject({
    start: at("08:00"),
    finish: at("09:48"),
    setupMinutes: 8,
    runMinutes: 70,
    segments: [
      { kind: "setup" },
      { units: 110, batches: 11 },
      { kind: "restart" },
      { units: 23, batches: 3 },
    ],
  });
  expect(schedule.verifySchedule(spec, result)).toEqual({ valid: true, findings: [] });
});
it("does not spend setup in a shift that cannot fit a single batch", () => {
  const spec = factory([op("A", { ready: at("08:53"), units: 10, split: "batches" })]);
  expect(schedule.scheduleOrders(spec).scheduled[0]).toMatchObject({
    start: at("09:30"),
    finish: at("09:40"),
    setupMinutes: 5,
  });
});
it("keeps an uninterrupted operation in one window and applies drying lag", () => {
  const spec = factory([
    op("face", { units: 150 }),
    op("reverse", { units: 5, predecessors: [{ operation: "face", lagMinutes: 15 }] }),
  ]);
  const result = schedule.scheduleOrders(spec);
  expect(result.scheduled.map((x) => [x.start, x.finish])).toEqual([
    [at("09:30"), at("10:50")],
    [at("11:05"), at("11:10")],
  ]);
  expect(schedule.machineLoad(spec, 60).reduce((n, b) => n + b.setup + b.run, 0)).toBe(85);
});
it("uses directional changeovers and chooses the earliest finishing eligible machine", () => {
  const spec = factory(
    [
      op("a", { routes: [route("press"), route("second")] }),
      op("b", {
        family: "cover",
        predecessors: [{ operation: "a" }],
        routes: [route("press"), route("second")],
      }),
    ],
    {
      machines: [
        {
          id: "press",
          calendar: "day",
          initialFamily: "text",
          changeover: 60,
          transitions: [{ from: "text", to: "cover", minutes: 2 }],
        },
        { id: "second", calendar: "day", initialFamily: "text", changeover: 8 },
      ],
    }
  );
  const result = schedule.scheduleOrders(spec);
