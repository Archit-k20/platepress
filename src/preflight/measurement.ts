import { z } from "zod";
import { type CgatsTable, fieldIndices, fieldNumber } from "./cgats.js";
import { labFromXyz } from "./icc-reader.js";
import {
  distribution,
  colorDifference,
  type DifferenceFormula,
  type ColorDifference,
  type Lab,
} from "./color-difference.js";

const bounded = z.number().finite().min(0).max(1000);
const tolerance = z.strictObject({
  maxPatch: bounded.optional(),
  maxMean: bounded.optional(),
  maxP95: bounded.optional(),
  maxAbsoluteLightness: bounded.optional(),
  maxRepeatSpread: bounded.optional(),
});
const policySchema = z.strictObject({
  formula: z.enum(["de76", "de94-graphic", "de00"]).default("de00"),
  idField: z.string().min(1).default("SAMPLE_ID"),
  colorFields: z.enum(["auto", "Lab", "XYZ"]).default("auto"),
  xyzWhite: z
    .tuple([z.number().positive(), z.number().positive(), z.number().positive()])
    .default([0.9642, 1, 0.8249]),
  repeats: z.enum(["reject", "average"]).default("reject"),
  join: z.enum(["exact", "reference", "intersection"]).default("exact"),
  conditionMismatch: z.enum(["error", "record"]).default("error"),
  deviceMismatch: z.enum(["error", "record", "ignore"]).default("error"),
  deviceTolerance: z.number().min(0).max(100).default(0.01),
  tolerance: tolerance.default({}),
  groups: z
    .array(
      z.strictObject({
        name: z.string().trim().min(1),
        ids: z.array(z.string()).min(1),
        tolerance: tolerance.optional(),
      })
    )
    .default([]),
});
export type MeasurementPolicy = z.input<typeof policySchema>;
export type ChartPatchKind = "paper" | "solid" | "tint" | "overprint" | "mixed" | "unknown";
export interface MeasuredPatch {
  id: string;
  lab: Lab;
  device: number[] | null;
  row: number;
}
export interface PatchComparison {
  id: string;
  category: ChartPatchKind;
  groups: string[];
  reference: Lab;
  measured: Lab;
  referenceRows: number[];
  measuredRows: number[];
  difference: ColorDifference;
  repeatSpread: number;
}
export interface MeasurementGate {
  group: string | null;
  metric: string;
  observed: number | null;
  limit: number;
  passed: boolean;
}
const deviceFields = {
  CMYK: ["CMYK_C", "CMYK_M", "CMYK_Y", "CMYK_K"],
  RGB: ["RGB_R", "RGB_G", "RGB_B"],
  GRAY: ["GRAY_K"],
};
const conditionKeys = [
  "DEVICE_CLASS",
  "ILLUMINANT",
  "OBSERVER",
  "MEASUREMENT_CONDITION",
  "MEASUREMENT_SOURCE",
  "MEASUREMENT_GEOMETRY",
  "FILTER",
  "INSTRUMENT_FILTER",
  "DEVCALSTD",
  "ILLUMINANT_WHITE_POINT_XYZ",
  "SAMPLE_BACKING",
];
export function measurementChart(table: CgatsTable, policy: MeasurementPolicy = {}) {
  const config = policySchema.parse(policy);
  const id = fieldIndices(table, [config.idField])[0];
  const labFields = ["LAB_L", "LAB_A", "LAB_B"],
    xyzFields = ["XYZ_X", "XYZ_Y", "XYZ_Z"];
  const useLab =
    config.colorFields === "Lab" ||
    (config.colorFields === "auto" && labFields.every((x) => table.fields.includes(x)));
  const coordinates = fieldIndices(table, useLab ? labFields : xyzFields);
  const display = table.properties.DEVICE_CLASS?.join(" ").trim().toUpperCase() === "DISPLAY";
  const normalized = table.properties.NORMALIZED_TO_Y_100?.join(" ").trim().toUpperCase();
  if (
    !useLab &&
    (normalized === "NO" || (display && table.identifier === "CTI3" && normalized !== "YES"))
  ) {
    throw new Error("XYZ measurements must be relative to a Y=100 reference white");
  }
  const device = Object.entries(deviceFields).find(([, fields]) =>
    fields.every((x) => table.fields.includes(x))
  );
  const deviceIndices = device ? fieldIndices(table, device[1]) : null;
  const patches = table.rows.map((row, i): MeasuredPatch => {
    const sample = row[id];
    if (!sample.trim()) throw new Error("Missing sample ID at row " + (i + 1));
    const values = coordinates.map((index) =>
      fieldNumber(row[index], table.fields[index], sample)
    ) as Lab;
    const lab = useLab
      ? values
      : labFromXyz(
          values.map((x) => x / 100),
          config.xyzWhite
        );
    const deviceValues =
      deviceIndices?.map((index) => fieldNumber(row[index], table.fields[index], sample)) ?? null;
    if (deviceValues?.some((x) => x < 0 || x > 100))
      throw new Error("Device coordinates outside 0–100 for sample " + sample);
    return { id: sample, lab, device: deviceValues, row: i + 1 };
  });
  const conditions: Record<string, string> = {};
  for (const key of conditionKeys) {
    const text = table.properties[key]?.join(" ").trim().replace(/\s+/g, " ").toUpperCase();
    if (text) conditions[key] = text;
  }
  return { patches, coordinates: useLab ? "Lab" : "XYZ", device: device?.[0] ?? null, conditions };
}
function groupSamples(rows: MeasuredPatch[], allowRepeats: boolean) {
  const groups = new Map<string, MeasuredPatch[]>();
  for (const row of rows) {
    const found = groups.get(row.id);
    if (found) {
      if (!allowRepeats) throw new Error("Repeated sample ID " + row.id);
      found.push(row);
    } else groups.set(row.id, [row]);
  }
  return groups;
}
function meanLab(rows: MeasuredPatch[]): Lab {
  const sum: Lab = [0, 0, 0];
  for (const r of rows) for (let i = 0; i < 3; i++) sum[i] += r.lab[i];
  return sum.map((x) => x / rows.length) as Lab;
}
function repeatSpread(patches: MeasuredPatch[], formula: DifferenceFormula) {
  // Maximum deviation from the mean, measured in the configured formula. This
  // remains linear in the number of repeat readings of one patch.
  if (patches.length === 1) return 0;
  const mean = meanLab(patches);
  return patches.reduce((max, p) => Math.max(max, colorDifference(mean, p.lab, formula).delta), 0);
}
function patchKind(device: string | null, inks: number[] | null, epsilon: number): ChartPatchKind {
  if (!inks || !device) return "unknown";
  if (device === "RGB") return inks.every((x) => 100 - x <= epsilon) ? "paper" : "mixed";
  const active = inks.filter((x) => x > epsilon);
  if (!active.length) return "paper";
  if (active.length === 1) return 100 - active[0] <= epsilon ? "solid" : "tint";
  return active.every((x) => 100 - x <= epsilon) ? "overprint" : "mixed";
}
function score(patches: PatchComparison[]) {
  const delta = distribution(patches.map((x) => x.difference.delta));
  const lightness = distribution(patches.map((x) => x.difference.dL));
  const da = distribution(patches.map((x) => x.difference.da)),
    db = distribution(patches.map((x) => x.difference.db));
  const worst = patches.reduce<PatchComparison | null>(
    (old, p) => (!old || p.difference.delta > old.difference.delta ? p : old),
    null
  );
  const repeat = distribution(patches.map((x) => x.repeatSpread));
  return {
    delta,
    lightness,
    meanBias: { dL: lightness.mean, da: da.mean, db: db.mean },
    repeat,
    worst: worst?.id ?? null,
  };
}
function gates(
  patches: PatchComparison[],
  limits: z.infer<typeof tolerance>,
  group: string | null
): MeasurementGate[] {
  const s = score(patches);
  const observed: Record<keyof typeof limits, number | null> = {
    maxPatch: s.delta.max,
    maxMean: s.delta.mean,
    maxP95: s.delta.p95,
    maxAbsoluteLightness:
      s.lightness.max !== null && s.lightness.min !== null
        ? Math.max(Math.abs(s.lightness.min), Math.abs(s.lightness.max))
        : null,
    maxRepeatSpread: s.repeat.max,
  };
  return Object.entries(limits).flatMap(([metric, limit]) => {
    if (limit === undefined) return [];
    const value = observed[metric as keyof typeof limits];
    return [{ group, metric, observed: value, limit, passed: value !== null && value <= limit }];
  });
}
export function compareMeasurements(
  reference: CgatsTable,
  measured: CgatsTable,
  policy: unknown = {}
) {
  const config = policySchema.parse(policy);
  const a = measurementChart(reference, config),
    b = measurementChart(measured, config);
  const differences = conditionKeys.flatMap((key) => {
    const left = a.conditions[key] ?? null,
      right = b.conditions[key] ?? null;
    return left === right ? [] : [{ field: key, reference: left, measured: right }];
  });
  if (config.conditionMismatch === "error" && differences.length)
    throw new Error("Measurement conditions differ: " + differences.map((d) => d.field).join(", "));
  const ref = groupSamples(a.patches, config.repeats === "average"),
    actual = groupSamples(b.patches, config.repeats === "average");
  const missing = [...ref.keys()].filter((k) => !actual.has(k)),
    extra = [...actual.keys()].filter((k) => !ref.has(k));
  if (config.join !== "intersection" && missing.length)
    throw new Error("Missing measured patches: " + missing.slice(0, 8).join(", "));
  if (config.join === "exact" && extra.length)
    throw new Error("Unexpected measured patches: " + extra.slice(0, 8).join(", "));
  const memberships = new Map<string, string[]>(),
    groupNames = new Set<string>();
  for (const g of config.groups) {
    if (groupNames.has(g.name)) throw new Error("Duplicate measurement group " + g.name);
    groupNames.add(g.name);
    for (const id of new Set(g.ids)) {
      if (!ref.has(id)) throw new Error("Unknown patch " + id + " in group " + g.name);
      const names = memberships.get(id);
      if (names) names.push(g.name);
      else memberships.set(id, [g.name]);
    }
  }
  const mismatchedDevice: string[] = [],
    patches: PatchComparison[] = [];
  for (const [id, targets] of ref) {
    const observations = actual.get(id);
    if (!observations) continue;
    const first = targets[0].device;
    if (config.deviceMismatch !== "ignore") {
      const values = [...targets, ...observations].map((p) => p.device);
      const different =
        a.device !== b.device ||
        values.some((x) =>
          x === null || first === null
            ? x !== first
            : x.length !== first.length ||
              x.some((v, i) => Math.abs(v - first[i]) > config.deviceTolerance)
        );
      if (different) mismatchedDevice.push(id);
    }
    const target = meanLab(targets),
      reading = meanLab(observations);
    patches.push({
      id,
      groups: memberships.get(id) ?? [],
      category: patchKind(a.device, first, config.deviceTolerance),
      reference: target,
      measured: reading,
      referenceRows: targets.map((p) => p.row),
      measuredRows: observations.map((p) => p.row),
      difference: colorDifference(target, reading, config.formula),
      repeatSpread: repeatSpread(observations, config.formula),
    });
  }
  if (config.deviceMismatch === "error" && mismatchedDevice.length)
    throw new Error("Device coordinates differ for " + mismatchedDevice.slice(0, 8).join(", "));
  if (!patches.length) throw new Error("No common patch IDs to measure");
  const gateResults = gates(patches, config.tolerance, null);
  const groups = config.groups.map((g) => {
    const selected = patches.filter((p) => p.groups.includes(g.name));
    gateResults.push(...gates(selected, g.tolerance ?? {}, g.name));
    return { name: g.name, ...score(selected) };
  });
  const categories = [...new Set(patches.map((p) => p.category))].sort().map((category) => ({
    category,
    ...score(patches.filter((p) => p.category === category)),
  }));
  return {
    formula: config.formula,
    referenceDevice: a.device,
    measuredDevice: b.device,
    missing,
    extra,
    conditions: differences,
    mismatchedDevice,
    patches,
    summary: score(patches),
    groups,
    categories,
    gates: gateResults,
    verdict: gateResults.length
      ? gateResults.every((g) => g.passed)
        ? "pass"
        : "fail"
      : "ungraded",
  };
}
