import { PAPER_CATALOG } from "./paper-catalog.js";
import { SIGNATURE_PRESETS } from "./signature-presets.js";

export { PAPER_CATALOG, type PaperGrade } from "./paper-catalog.js";
export { SIGNATURE_PRESETS, type SignaturePreset } from "./signature-presets.js";
export { PRESS_TOLERANCE_STEPS, SPOT_PATCH_TOLERANCES } from "./tolerance-matrices.js";
export function lookupPaper(id: string) {
  return PAPER_CATALOG.find((row) => row.id === id);
}
export function presetByName(name: string) {
  return SIGNATURE_PRESETS.find((row) => row.name === name);
}
