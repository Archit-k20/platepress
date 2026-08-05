import { describe, expect, it } from "vitest";
import {
  PAPER_CATALOG,
  SIGNATURE_PRESETS,
  PRESS_TOLERANCE_STEPS,
  lookupPaper,
  presetByName,
} from "../src/reference/index.js";

describe("reference catalog", () => {
  it("lists many paper grades with stable ids", () => {
    expect(PAPER_CATALOG.length).toBeGreaterThan(500);
    const first = PAPER_CATALOG[0]!;
