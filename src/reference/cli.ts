import {
  PAPER_CATALOG,
  SIGNATURE_PRESETS,
  PRESS_TOLERANCE_STEPS,
  lookupPaper,
  presetByName,
} from "./index.js";

const help = `Platepress reference — imposition presets, paper catalog and press tolerances
  platepress reference papers [ID]
  platepress reference signatures [NAME]
  platepress reference tolerances
  platepress reference --help

Read-only tables used by planning, preflight and press calibration workflows.`;

export function referenceHelp() {
  return help;
}

export async function runReferenceCli(args: string[]) {
  const [sub, key] = args;
  if (!sub || sub === "--help" || sub === "-h") {
    console.log(help);
    return;
  }
  if (sub === "papers") {
    if (key) {
      const row = lookupPaper(key);
      if (!row) throw new Error("Unknown paper grade: " + key);
      console.log(JSON.stringify(row, null, 2));
      return;
    }
    console.log(JSON.stringify(PAPER_CATALOG.slice(0, 50), null, 2));
    console.error(`… ${PAPER_CATALOG.length} grades total; pass an ID for one row.`);
    return;
  }
  if (sub === "signatures") {
    if (key) {
      const row = presetByName(key);
      if (!row) throw new Error("Unknown signature preset: " + key);
      console.log(JSON.stringify(row, null, 2));
      return;
    }
    console.log(JSON.stringify(SIGNATURE_PRESETS.slice(0, 40), null, 2));
    console.error(`… ${SIGNATURE_PRESETS.length} presets total; pass a name for one row.`);
    return;
  }
  if (sub === "tolerances") {
    console.log(
      JSON.stringify(
        { press: PRESS_TOLERANCE_STEPS.slice(0, 20), count: PRESS_TOLERANCE_STEPS.length },
        null,
        2
      )
    );
    return;
  }
  throw new Error("Unknown reference subcommand.\n" + help);
}