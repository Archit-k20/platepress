import { expect, it } from "vitest";
import {
  shopActuals,
  payrollTickets,
  recoverSchedule,
  compareCapacity,
  schedulePressure,
  verifySchedule,
} from "../src/schedule/index.js";
const at = (v: string) => "2026-11-20T" + v + "Z";
const op = (id: string, machine: string, extra = {}) => ({
  id,
  order: "book",
  family: "text",
  units: 40,
  routes: [{ machine, batchUnits: 10, batchMinutes: 10 }],
  ...extra,
});
const spec = () => ({
  version: 1,
  start: at("08:00"),
  end: at("13:00"),
  calendars: [
    {
      id: "day",
      availability: {
        week: [{ weekdays: [5], start: "08:00", end: "13:00" }],
        closures: [{ start: at("09:00"), end: at("09:15") }],
      },
    },
  ],
  machines: [
    { id: "P", calendar: "day" },
    { id: "F", calendar: "day" },
  ],
  operations: [
    op("front", "P"),
    op("fold", "F", { predecessors: [{ operation: "front", lagMinutes: 10 }], due: at("09:50") }),
  ],
});
const book = (
  id: string,
  operation: string,
  machine: string,
  start: string,
  end: string,
  good: number,
  extra = {}
) => ({
  kind: "book",
  id,
  recorded: at(end),
  work: {
    operation,
    machine,
    start: at(start),
    end: at(end),
    good,
    scrap: 0,
    crew: ["Pat"],
    ...extra,
  },
});
const done = book("a", "front", "P", "08:00", "08:30", 40);
const partial = book("b", "fold", "F", "08:45", "09:10", 15, { scrap: 3, setupMinutes: 3 });
const log = (...entries: unknown[]) => ({ version: 1, entries });
it("attributes time outside the calendar, scrap and observed completion independently", () => {
  const s = spec(),
    j = log(done, partial, done);
  const a = shopActuals(s, j, at("09:20"));
  expect(a.events).toBe(2);
  expect(a.operations[0].completed).toBe(at("08:30"));
  expect(a.operations[1]).toMatchObject({
    good: 15,
    scrap: 3,
    remaining: 25,
    setupMinutes: 3,
    runMinutes: 22,
  });
  expect(a.machines.find((m) => m.machine === "F")?.outsideMinutes).toBe(10);
  expect(payrollTickets(s, j, at("09:20"))[1]).toMatchObject({
    from: at("08:45"),
    order: "book",
    stage: "fold",
  });
});
it("reconstructs the recorded state before corrections and catches invalidated dependencies", () => {
  const voidTicket = {
    id: "correction",
    kind: "void",
    recorded: at("09:30"),
    target: "a",
    reason: "wrong traveler",
  };
  const j = log(done, partial, voidTicket);
  expect(shopActuals(spec(), j, at("09:00")).tickets).toHaveLength(1);
  expect(() => shopActuals(spec(), j, at("10:00"))).toThrow(/predecessor/);
  const fix = book("replacement", "front", "P", "08:00", "08:32", 40);
  const revised = shopActuals(
    spec(),
    log(...j.entries, { ...fix, recorded: at("09:30") }),
    at("10:00")
  );
  expect(revised.operations[0].completed).toBe(at("08:32"));
});
it("detects double-booked crew and oversupply even across independently eligible machines", () => {
  const s = spec();
  s.operations.push(op("other", "F"));
  expect(() =>
    shopActuals(s, log(done, { ...book("b", "other", "F", "08:20", "08:45", 10) }), at("09:00"))
  ).toThrow(/Overlapping/);
  expect(() =>
    shopActuals(s, log({ ...done, work: { ...done.work, good: 41 } }), at("09:00"))
  ).toThrow(/outstanding/);
});
it("recovers outstanding output with completed dependencies, lot release and machine-specific outages", () => {
  const s = spec(),
    r = recoverSchedule(s, log(done, partial), {
      asOf: at("09:20"),
      release: [{ operation: "fold", at: at("09:35"), reason: "drying check" }],
      outages: [
        { machine: "F", window: { start: at("09:35"), end: at("10:00") }, reason: "belt change" },
      ],
    });
  expect(r.forecast.scheduled).toHaveLength(1);
  expect(r.forecast.scheduled[0]).toMatchObject({
    id: "fold",
    start: at("10:00"),
    finish: at("10:30"),
  });
  expect(r.specification.operations[0]).toMatchObject({ units: 25, predecessors: [] });
  expect(verifySchedule(r.specification, r.forecast).valid).toBe(true);
  expect(r.progress[0].state).toBe("finished");
  expect(r.progress[1].deltaMinutes).toBe(35);
});
it("traces elapsed slack from a predecessor through its waiting successor", () => {
  const s = spec(),
    p = schedulePressure(s);
  expect(p.operations.find((o) => o.operation === "fold")?.slackMinutes).toBe(-5);
  expect(p.operations.find((o) => o.operation === "front")).toMatchObject({
    controlledBy: "fold",
    constraint: "predecessor",
    slackMinutes: 20,
  });
});
it("ranks a capacity change against a breakdown and leaves the baseline unchanged", () => {
  const s = spec(),
    before = JSON.stringify(s),
    q = compareCapacity(s, [
      {
        id: "out",
        changes: [
          { kind: "outage", machine: "F", window: { start: at("08:00"), end: at("13:00") } },
        ],
      },
      { id: "fast", changes: [{ kind: "speed", machine: "P", numerator: 2, denominator: 1 }] },
    ]);
  expect(q.options.map((o) => o.id)).toEqual(["fast", "out"]);
  expect(q.options[1].displaced).toEqual(["fold"]);
  expect(JSON.stringify(s)).toBe(before);
});
