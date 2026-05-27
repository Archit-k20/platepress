import { createHash } from "node:crypto";
import type { PreflightProfile } from "./profile.js";
export function canonicalJson(value: unknown): string {
  if (value === null || typeof value === "string" || typeof value === "boolean")
    return JSON.stringify(value);
  if (typeof value === "number" && Number.isFinite(value)) return JSON.stringify(value);
  if (Array.isArray(value)) return "[" + value.map(canonicalJson).join(",") + "]";
  if (typeof value === "object" && value) {
    const fields = Object.entries(value).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    return "{" + fields.map(([k, v]) => JSON.stringify(k) + ":" + canonicalJson(v)).join(",") + "}";
  }
  throw new Error("Fingerprint requires JSON values");
}
export function receiptHash(value: unknown) {
  return createHash("sha256").update(canonicalJson(value), "utf8").digest("hex");
}
export function preflightPolicyId(p: PreflightProfile) {
  function asSet(list: string[] | null) {
    return list === null ? null : [...new Set(list)].sort();
  }
  return receiptHash({
    ...p,
    allowedColorSpaces: asSet(p.allowedColorSpaces),
    allowedSpotColors: asSet(p.allowedSpotColors),
  });
}
