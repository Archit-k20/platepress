import { describe, expect, it } from "vitest";
import {
  parseMeasurementFile,
  serializeMeasurementFile,
  tableAt,
  colorDifference,
  distribution,
  compareMeasurements,
  measurementChart,
} from "../src/preflight/index.js";
import type { CgatsTable, Lab } from "../src/preflight/index.js";

const twoPatches = [
  "CTI3",
  'DESCRIPTOR "Bar #4 ""reprint""" # note',
  'KEYWORD "SHIFT"',
  "SHIFT night",
  "NUMBER_OF_FIELDS 5",
  "BEGIN_DATA_FORMAT",
  "SAMPLE_ID LAB_L",
  "LAB_A LAB_B GRAY_K",
  "END_DATA_FORMAT",
  "NUMBER_OF_SETS 2",
  "BEGIN_DATA",
  '"paper white" 99 0 -1 0',
  "K90 18 1 1 90",
  "END_DATA",
].join("\r\n");
function modified(t: CgatsTable, rows: string[][]) {
  return { ...t, rows };
}
describe("CGATS measurement interchange", () => {
  it("round trips quoted IDs, quotes, metadata, multiline fields and table boundaries", () => {
    const file = parseMeasurementFile(
      "\uFEFF" + twoPatches + "\n" + twoPatches.replace("CTI3", "CAL")
    );
    expect(file.tables).toHaveLength(2);
    expect(tableAt(file).properties.DESCRIPTOR).toEqual(['Bar #4 "reprint"']);
    expect(tableAt(file, 2).identifier).toBe("CAL");
    expect(parseMeasurementFile(serializeMeasurementFile(file))).toEqual(file);
    expect(() => tableAt(file, 3)).toThrow(/range/);
  });
  it("reads a subsequent table with no repeated identifier", () => {
    const doc = parseMeasurementFile(twoPatches + "\n" + twoPatches.slice(6));
    expect(doc.tables[1].identifier).toBe("CTI3");
  });
  it.each([
    ["NUMBER_OF_FIELDS 5", "NUMBER_OF_FIELDS 4", "field names"],
    ["SAMPLE_ID LAB_L", "SAMPLE_ID SAMPLE_ID", "repeated field"],
    ["K90 18 1 1 90", "K90 18 1 90", "cells"],
    ["K90 18 1 1 90", '"K90 18 1 1 90', "unterminated"],
    ["SHIFT night", "SHIFT night\nSHIFT noon", "duplicate property"],
  ])("rejects the replacement of %j by %j for %s", (from, to, reason) => {
    expect(() => parseMeasurementFile(twoPatches.replace(from, to))).toThrow(new RegExp(reason));
  });
  it("recognizes scientific notation and rejects partial numeric tokens", () => {
    const t = tableAt(parseMeasurementFile(twoPatches));
    const p = measurementChart(modified(t, [["3", "1e2", ".2", "-2", "75"]])).patches[0];
    expect(p.lab).toEqual([100, 0.2, -2]);
    expect(() => measurementChart(modified(t, [["3", "1foo", ".2", "-2", "75"]]))).toThrow(/LAB_L/);
  });
});
describe("color difference and press tolerances", () => {
  it.each([
    [[50, 2.6772, -79.7751], [50, 0, -82.7485], 2.0425],
    [[50, 3.1571, -77.2803], [50, 0, -82.7485], 2.8615],
    [[50, 0, 0], [50, -1, 2], 2.3669],
    [[20, 0, 0], [20, 0, 0], 0],
  ] as [Lab, Lab, number][])(
    "evaluates the CIEDE2000 difference between %j and %j",
    (a, b, delta) => {
      expect(colorDifference(a, b).delta).toBeCloseTo(delta, 4);
      expect(colorDifference(b, a).delta).toBeCloseTo(delta, 4);
    }
  );
  it("reports interpolated quantiles, sample spread and undefined statistics for empty samples", () => {
    expect(distribution([2, 10, 6]).median).toBe(6);
    expect(distribution([2, 10, 6]).standardDeviation).toBe(4);
    expect(distribution([])).toMatchObject({ count: 0, p95: null, mean: null });
  });
  it("joins by stable patch ID, averages repeated readings, retains signed shifts and evaluates group gates", () => {
    const ref = tableAt(parseMeasurementFile(twoPatches));
    const actual = modified(ref, [
      ["K90", "22", "1", "1", "90"],
      ["paper white", "99", "0", "-1", "0"],
      ["K90", "20", "1", "1", "90"],
    ]);
    expect(() => compareMeasurements(ref, actual)).toThrow(/Repeated/);
    const r = compareMeasurements(ref, actual, {
      formula: "de76",
      repeats: "average",
      tolerance: { maxPatch: 3, maxRepeatSpread: 1 },
      groups: [{ name: "shadows", ids: ["K90"], tolerance: { maxAbsoluteLightness: 2.5 } }],
    });
    expect(r.verdict).toBe("fail");
    expect(r.patches[1]).toMatchObject({
      id: "K90",
      category: "tint",
      measuredRows: [1, 3],
      repeatSpread: 1,
      difference: { delta: 3, dL: 3 },
    });
    expect(r.summary.meanBias.dL).toBe(1.5);
    expect(r.gates.map((x) => x.passed)).toEqual([true, true, false]);
  });
  it("records missing condition metadata and device contamination only when policy permits", () => {
    const ref = tableAt(parseMeasurementFile(twoPatches));
    ref.properties.ILLUMINANT = ["D50"];
    const actual = { ...ref, rows: [["K90", "18", "1", "1", "93"]], properties: {} };
    expect(() => compareMeasurements(ref, actual)).toThrow(/conditions/);
    const p = { conditionMismatch: "record", join: "intersection" };
    expect(() => compareMeasurements(ref, actual, p)).toThrow(/Device coordinates/);
    const score = compareMeasurements(ref, actual, { ...p, deviceMismatch: "record" });
    expect(score).toMatchObject({
      verdict: "ungraded",
      missing: ["paper white"],
      mismatchedDevice: ["K90"],
      conditions: [{ field: "ILLUMINANT", reference: "D50", measured: null }],
    });
  });
  it("normalizes tristimulus coordinates with a declared reference white", () => {
    const origin = tableAt(parseMeasurementFile(twoPatches));
    const t = {
      ...origin,
      fields: ["SAMPLE_ID", "XYZ_Z", "XYZ_Y", "XYZ_X"],
      rows: [["paper", "82.49", "100", "96.42"]],
    };
    expect(measurementChart(t).patches[0].lab).toEqual([100, 0, 0]);
  });
});
it("declines absolute display XYZ when a relative normalization was not declared", () => {
  const table = tableAt(parseMeasurementFile(twoPatches));
  const chart = {
    ...table,
    identifier: "CTI3",
    fields: ["SAMPLE_ID", "XYZ_X", "XYZ_Y", "XYZ_Z"],
    rows: [["white", "96.42", "100", "82.49"]],
    properties: { DEVICE_CLASS: ["DISPLAY"] },
  };
  expect(() => measurementChart(chart)).toThrow(/Y=100/);
  expect(
    measurementChart({
      ...chart,
      properties: { ...chart.properties, NORMALIZED_TO_Y_100: ["YES"] },
    }).patches[0].lab[0]
  ).toBe(100);
});
