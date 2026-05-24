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
  expect(result.scheduled.map((o) => [o.machine, o.setupMinutes])).toEqual([
    ["press", 0],
    ["press", 2],
  ]);
});
it("marks capacity failures and their descendants and schedules independent work", () => {
  const spec = factory([
    op("A", { units: 20000 }),
    op("B", { predecessors: [{ operation: "A" }] }),
    op("C", { order: "other" }),
  ]);
  const result = schedule.scheduleOrders(spec);
  expect(result.unscheduled).toEqual([
    { id: "A", reason: "capacity", blockedBy: [] },
    { id: "B", reason: "predecessor", blockedBy: ["A"] },
  ]);
  expect(result.scheduled.map((o) => o.id)).toEqual(["C"]);
  expect(result.orders.find((o) => o.order === "catalogue")).toMatchObject({
    complete: false,
    finish: null,
  });
});
it("honors calendar closures inside openings and overnight shifts that started yesterday", () => {
  const spec = factory([op("night")], {
    start: at("00:00"),
    end: at("03:00"),
    calendars: [
      {
        id: "day",
        availability: {
          week: [{ weekdays: [4], start: "22:00", end: "01:00" }],
          openings: [{ start: at("00:30"), end: at("01:30") }],
          closures: [{ start: at("00:10"), end: at("00:20") }],
        },
      },
    ],
  });
  const result = schedule.scheduleOrders(spec);
  expect(result.scheduled[0].start).toBe(at("00:20"));
  expect(result.machines[0].availableMinutes).toBe(80);
});
it("detects cycles and misses in machine and predecessor references", () => {
  expect(() =>
    schedule.scheduleOrders(factory([op("a", { predecessors: [{ operation: "a" }] })]))
  ).toThrow(/Cycle/);
  expect(() =>
    schedule.scheduleOrders(factory([op("a", { predecessors: [{ operation: "b" }] })]))
  ).toThrow(/Unknown predecessor/);
  expect(() => schedule.scheduleOrders(factory([op("a", { routes: [route("nope")] })]))).toThrow(
    /Unknown machine/
  );
});
it("independently catches altered batches, time windows and duplicate assignments", () => {
  const spec = factory([op("a"), op("b", { predecessors: [{ operation: "a", lagMinutes: 5 }] })]);
  const report = schedule.scheduleOrders(spec);
  report.scheduled[0].segments[1].units = 1;
  report.scheduled[1].start = at("08:00");
  report.scheduled[1].segments[0].end = at("09:15");
  report.unscheduled.push({ id: "a", reason: "capacity", blockedBy: [] });
  const codes = schedule.verifySchedule(spec, report).findings.map((f) => f.code);
  expect(codes).toEqual(
    expect.arrayContaining(["duplicate", "overlap", "precedence", "batch-units", "calendar"])
  );
});
it("generates finishing dependencies for complete runs and respects already printed forms", () => {
  const p = planJob(job(8)),
    profile = {
      order: "book",
      copies: 30,
      front: [route()],
      back: [route()],
      fold: [route()],
      bind: [route()],
      drying: 9,
    };
  const all = schedule.printOperations(p, profile);
  expect(all).toHaveLength(7);
  expect(all.at(-1)?.predecessors).toHaveLength(2);
  const selection = { fingerprint: p.fingerprint, sheets: [p.sheets[1].id] };
  const partial = schedule.printOperations(p, { ...profile, selection });
  expect(partial.map((o) => o.id)).toEqual([
    "book/front/S001-02",
    "book/back/S001-02",
    "book/fold/S001-02",
  ]);
  expect(partial[1].predecessors[0].lagMinutes).toBe(9);
  expect(
    schedule.printOperations(p, { ...profile, selection, existingForms: [p.sheets[0].id] })
  ).toHaveLength(4);
});
it("compares a revised workload and escapes quoted order IDs in CSV", () => {
  const a = schedule.scheduleOrders(factory([op("a", { order: 'customer,"A"' })]));
  const b = schedule.scheduleOrders(factory([op("a", { units: 60 })]));
  expect(schedule.scheduleChanges(a, b)).toMatchObject([{ id: "a", finishShift: 10 }]);
  expect(schedule.scheduleCsv(a)).toContain('"customer,""A"""');
});
