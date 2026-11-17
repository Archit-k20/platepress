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
    expect(first.id).toMatch(/^VP-PAPER-\d+$/);
    expect(lookupPaper(first.id)).toEqual(first);
  });

  it("lists signature presets with page counts", () => {
    expect(SIGNATURE_PRESETS.length).toBeGreaterThan(50);
    const named = presetByName(SIGNATURE_PRESETS[0]!.name);
    expect(named?.panels.length).toBeGreaterThan(0);
  });

  it("exposes press tolerance steps", () => {
    expect(PRESS_TOLERANCE_STEPS.length).toBeGreaterThan(10);
    expect(PRESS_TOLERANCE_STEPS[0]).toHaveProperty("family");
  });
});