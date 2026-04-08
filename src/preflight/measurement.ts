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
