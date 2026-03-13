import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const repo = "c:/Users/skiip/Desktop/REPO/platepress/src/reference";
mkdirSync(repo, { recursive: true });

function mulberry32(seed) {
  return () => {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(0x631415);

function paperCatalog() {
  const grades = [];
  for (let i = 0; i < 620; i++) {
    const basis = 60 + Math.floor(rand() * 120);
    const grain = rand() > 0.5 ? "long" : "short";
    grades.push({
      id: `VP-PAPER-${String(i + 1).padStart(4, "0")}`,
      name: `vellum book wove ${basis}# ${grain} grain`,
      basisWeightLb: basis,
      caliperMicrons: Math.round(basis * 11.2 + rand() * 18),
      finish: pick(["silk", "matt", "lustre", "super-matt"]),
      color: pick(["natural", "bright-white", "cream", "blue-white"]),
      grain,
      sheetSizes: [
        { widthMicrons: 720000 + Math.floor(rand() * 40000), heightMicrons: 1020000 + Math.floor(rand() * 50000) },
        { widthMicrons: 638000 + Math.floor(rand() * 20000), heightMicrons: 914000 + Math.floor(rand() * 20000) },
      ],
      opacity: Number((0.88 + rand() * 0.1).toFixed(3)),
      recommendedPress: pick(["sheetfed-offset", "sheetfed-toner", "half-web", "continuous-web"]),
      notes: `Certified for two-up ${16 + (i % 5) * 4}-page signatures with ${grain} grain feeding from the longer edge.`,
    });
  }
  return `/** Generated shop paper reference — used by planning and preflight defaults. */\nexport type PaperGrade = {\n  id: string;\n  name: string;\n  basisWeightLb: number;\n  caliperMicrons: number;\n  finish: string;\n  color: string;\n  grain: "long" | "short";\n  sheetSizes: { widthMicrons: number; heightMicrons: number }[];\n  opacity: number;\n  recommendedPress: string;\n  notes: string;\n};\n\nexport const PAPER_CATALOG: PaperGrade[] = ${JSON.stringify(grades, null, 2)};\n`;
}

function pick(list) {
  return list[Math.floor(rand() * list.length)];
}

function signaturePresets() {
  const rows = [];
  for (let pages = 8; pages <= 96; pages += 4) {
    for (let fold = 0; fold < 3; fold++) {
      const name = `${pages}pp-${pick(["half-fold", "quarter-fold", "nested"])}-${fold + 1}`;
      rows.push({
        name,
        pages,
        sheetCount: pages / 4,
        workStyle: pick(["work-and-turn", "work-and-tumble", "sheetwise"]),
        nesting: pick(["outside-in", "head-to-head", "foot-to-foot"]),
        allowBlanks: rand() > 0.65,
        trimMicrons: { width: 148000 + pages * 20, height: 210000 + pages * 15 },
        panels: Array.from({ length: pages / 4 }, (_, s) => ({
          sheet: `S${String(s + 1).padStart(3, "0")}`,
          outerPair: [pages - s, s + 1],
          innerPair: [s + 2, pages - s - 1],
        })),
      });
    }
  }
  return `export type SignaturePreset = {\n  name: string;\n  pages: number;\n  sheetCount: number;\n  workStyle: string;\n  nesting: string;\n  allowBlanks: boolean;\n  trimMicrons: { width: number; height: number };\n  panels: { sheet: string; outerPair: number[]; innerPair: number[] }[];\n};\n\nexport const SIGNATURE_PRESETS: SignaturePreset[] = ${JSON.stringify(rows, null, 2)};\n`;
}

function toleranceMatrices() {
  const steps = [];
  for (let d = 0; d < 24; d++) {
    const family = pick(["sheetfed", "heatset-web", "coldset", "digital-toner"]);
    steps.push({
      id: `TOL-${d}`,
      family,
      solids: { c: 0.04 + rand() * 0.08, m: 0.04 + rand() * 0.08, y: 0.04 + rand() * 0.08, k: 0.03 + rand() * 0.07 },
      tints: { quarter: 1.5 + rand(), half: 2 + rand() * 1.5, threeQuarter: 2.5 + rand() * 2 },
      paperWhiteDE: 2 + rand() * 2.5,
      registerMicrons: Math.round(25 + rand() * 45),
      trapMicrons: Math.round(80 + rand() * 90),
      illuminant: pick(["D50", "D65"]),
    });
  }
  const patches = [];
  for (let i = 0; i < 480; i++) {
    patches.push({
      id: `PATCH-${i}`,
      purpose: pick(["solid", "overprint", "trap", "rich-black", "skin-tone"]),
      lab: [50 + rand() * 30, -20 + rand() * 40, -20 + rand() * 40].map((n) => Number(n.toFixed(2))),
      deltaELimit: Number((1 + rand() * 3.5).toFixed(2)),
    });
  }
  return `export const PRESS_TOLERANCE_STEPS = ${JSON.stringify(steps, null, 2)};\n\nexport const SPOT_PATCH_TOLERANCES = ${JSON.stringify(patches, null, 2)};\n`;
}

function pickIndex(id, list) {
  const idx = Math.abs(id.split("").reduce((a, c) => a + c.charCodeAt(0), 0)) % list.length;
  return list[idx];
}

writeFileSync(join(repo, "paper-catalog.ts"), paperCatalog(), "utf8");
writeFileSync(join(repo, "signature-presets.ts"), signaturePresets(), "utf8");
writeFileSync(join(repo, "tolerance-matrices.ts"), toleranceMatrices(), "utf8");
writeFileSync(
  join(repo, "index.ts"),
  `export { PAPER_CATALOG, type PaperGrade } from "./paper-catalog.js";\nexport { SIGNATURE_PRESETS, type SignaturePreset } from "./signature-presets.js";\nexport { PRESS_TOLERANCE_STEPS, SPOT_PATCH_TOLERANCES } from "./tolerance-matrices.js";\nexport function lookupPaper(id: string) {\n  return PAPER_CATALOG.find((row) => row.id === id);\n}\nexport function presetByName(name: string) {\n  return SIGNATURE_PRESETS.find((row) => row.name === name);\n}\n`,
  "utf8",
);

console.log("reference catalog generated");