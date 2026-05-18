import { z } from "zod";
import type { Plan } from "../types.js";
import { readSignatureTag } from "./marks.js";
const capture = z.strictObject({
  fingerprint: z.string(),
  sequence: z.array(z.string().max(256)).max(100_000),
  order: z.enum(["ascending", "descending"]).default("ascending"),
  requireForward: z.boolean().default(true),
  acceptCorrected: z.boolean().default(false),
});
export interface GatherIssue {
  kind:
    | "unreadable"
    | "unexpected"
    | "inverted"
    | "corrected"
    | "duplicate"
    | "missing"
    | "out-of-sequence";
  row: number | null;
  signature: number | null;
  detail: string;
}
interface Reading {
  row: number;
  signature: number;
  expectedPosition: number;
}
// Recover a longest increasing set of unique, recognized sections. This avoids
// marking every subsequent section wrong when a single feeder fires out of turn.
function alignedRows(readings: Reading[]) {
  const tails: number[] = [],
    previous = new Int32Array(readings.length);
  previous.fill(-1);
  for (let i = 0; i < readings.length; i++) {
    let lo = 0,
      hi = tails.length;
    while (lo < hi) {
      const mid = Math.floor((lo + hi) / 2);
      if (readings[tails[mid]].expectedPosition < readings[i].expectedPosition) lo = mid + 1;
      else hi = mid;
    }
    if (lo) previous[i] = tails[lo - 1];
    tails[lo] = i;
  }
  const kept = new Set<number>();
  let i = tails.length ? tails[tails.length - 1] : -1;
  while (i >= 0) {
    kept.add(readings[i].row);
    i = previous[i];
  }
  return kept;
}
export function inspectGather(plan: Plan, input: unknown) {
  const c = capture.parse(input);
  if (c.fingerprint !== plan.fingerprint)
    throw new Error("Gather inspection fingerprint differs from job");
  const expected = plan.signatures.map((s) => s.number);
  if (c.order === "descending") expected.reverse();
  const positions = new Map(expected.map((id, i) => [id, i]));
  const issues: GatherIssue[] = [],
    readings: Reading[] = [],
    seen = new Set<number>();
  let corrected = 0;
  for (const [index, bits] of c.sequence.entries()) {
    const row = index + 1,
      r = readSignatureTag(bits);
    if (!r.ok) {
      issues.push({ kind: "unreadable", row, signature: null, detail: r.reason });
      continue;
    }
    const signature = r.signature,
      pos = positions.get(signature);
    if (r.correctedCell !== null) {
      corrected++;
      if (!c.acceptCorrected)
        issues.push({
          kind: "corrected",
          row,
          signature,
          detail: "Corrected cell " + r.correctedCell,
        });
    }
    if (c.requireForward && r.orientation !== "forward")
      issues.push({ kind: "inverted", row, signature, detail: "Gathering scanned head first" });
    if (pos === undefined) {
      issues.push({
        kind: "unexpected",
        row,
        signature,
        detail: "Signature absent from expected book",
      });
      continue;
    }
    if (seen.has(signature)) {
      issues.push({ kind: "duplicate", row, signature, detail: "Feeder repeated signature" });
      continue;
    }
    seen.add(signature);
    readings.push({ row, signature, expectedPosition: pos });
  }
  const aligned = alignedRows(readings);
  for (const r of readings)
    if (!aligned.has(r.row))
      issues.push({
        kind: "out-of-sequence",
        row: r.row,
        signature: r.signature,
        detail: "Displaced relative to retained order",
      });
  for (const id of expected)
    if (!seen.has(id))
      issues.push({ kind: "missing", row: null, signature: id, detail: "No recognized row" });
  return {
    fingerprint: plan.fingerprint,
    passed: !issues.length,
    rows: c.sequence.length,
    expected: expected.length,
    recognized: seen.size,
    aligned: aligned.size,
    corrected,
    issues,
  };
}
