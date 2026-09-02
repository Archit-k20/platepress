import { readFile, realpath } from "node:fs/promises";
import { dirname, isAbsolute, relative, resolve, sep } from "node:path";
import { readJson, report, publish } from "../cli-io.js";
import { parseMeasurementFile, tableAt } from "./cgats.js";
import { compareMeasurements, measurementChart } from "./measurement.js";
import { compareSpectralCharts } from "./spectrum.js";
import { inspectRasters } from "./raster.js";
import { auditDocumentFonts } from "./font-audit.js";
import { previewAnnotationFlatten, flattenAnnotations } from "./flatten.js";
import { proofSpotColors } from "./spot-proof.js";
import { artworkManifest } from "./page-signature.js";
import { compareArtwork } from "./page-match.js";
import { artworkJobImpact } from "./revision-job.js";
import { calibrateToneRamps, verifyToneRamps } from "./tone-ramp.js";
import { inspectLayers } from "./layers.js";
import { inspectFields } from "./fields.js";
import { inspectNavigation } from "./navigation.js";
import { inspectFontProgram } from "./font-program.js";
import { probeIccLut, compareIccLuts } from "./icc-transform.js";
import { openReview, applyReview, reviewStatus, reviewRevision } from "./review.js";
import { inspectIcc, sampleMatrixProfile, embeddedIntents } from "./icc.js";
import { inspectPageLabels, selectPhysicalPages } from "./labels.js";
import { previewPdfRepair, applyPdfRepair } from "./repair.js";
import { analyzePdf } from "./analyze.js";
import { evaluatePreflight, preflightPdf } from "./evaluate.js";
import { parseProfile } from "./profile.js";
import { comparePreflights } from "./diff.js";
import { preflightJob } from "./job.js";
import { summarizePreflight, separationInventory } from "./summary.js";

export const preflightHelp = `platepress preflight scan FILE.pdf [PROFILE]
platepress preflight summary FILE.pdf [PROFILE]
platepress preflight inks FILE.pdf
platepress preflight spot-proof FILE.pdf [OPTIONS.json]
platepress preflight rasters FILE.pdf [OPTIONS.json]
platepress preflight fonts FILE.pdf [OPTIONS.json]
platepress preflight navigation FILE.pdf
platepress preflight fields FILE.pdf
platepress preflight flatten-plan FILE.pdf RECIPE.json
platepress preflight flatten FILE.pdf RECIPE.json OUTPUT.pdf
platepress preflight layers FILE.pdf [SCENARIO.json]
platepress preflight sfnt FONT.ttf [TEXT] [COLLECTION-INDEX]
platepress preflight review-open FILE.pdf PROFILE REVIEW.json [POLICY.json]
platepress preflight review-apply REVIEW.json BATCH.json UPDATED.json
platepress preflight review-status REVIEW.json ISO-TIMESTAMP
platepress preflight review-revision REVIEW.json FILE.pdf PROFILE ISO-TIMESTAMP
platepress preflight icc PROFILE.icc
platepress preflight icc-probe PROFILE.icc TAG SAMPLES.json [simplex|multilinear]
platepress preflight icc-compare OLD.icc NEW.icc TAG SAMPLES.json [simplex|multilinear]
platepress preflight icc-sample PROFILE.icc COMPONENT [COMPONENT ...]
platepress preflight output-intents FILE.pdf
platepress preflight labels FILE.pdf
platepress preflight pages FILE.pdf SELECTION.json
platepress preflight repair-plan FILE.pdf RECIPE.json
platepress preflight repair FILE.pdf RECIPE.json OUTPUT.pdf
platepress preflight chart MEASUREMENTS.txt [TABLE]
platepress preflight compare-charts TARGET.txt READINGS.txt [POLICY.json]
platepress preflight compare-spectra TARGET.txt READINGS.txt CONDITIONS.json
platepress preflight plate-curve READINGS.txt CONFIG.json
platepress preflight plate-verify ORIGINAL.txt TRIAL.txt CONFIG.json
platepress preflight diff OLD.pdf NEW.pdf [PROFILE]
platepress preflight manifest FILE.pdf
platepress preflight artwork-diff OLD.pdf NEW.pdf [ALIGNMENT.json]
platepress preflight impact JOB.json SOURCE OLD.pdf NEW.pdf
platepress preflight job JOB.json [PROFILE] [SELECTION.json]
platepress preflight profile [proof|production|offset]

PROFILE is a preset name or a path to a profile JSON file.`;

async function profileArg(arg: string | undefined) {
  return parseProfile(
    !arg || ["proof", "production", "offset"].includes(arg) ? arg : await readJson(arg)
  );
}
export async function runPreflightCli(args: string[]): Promise<void> {
  const [command, ...files] = args;
  if (command === "--help" || command === "-h") {
    console.log(preflightHelp);
    return;
  }
  switch (command) {
    case "flatten-plan":
    case "flatten": {
      if (files.length !== (command === "flatten" ? 3 : 2)) break;
      const bytes = await readFile(files[0]),
        spec = await readJson(files[1]);
      if (command === "flatten-plan") report(await previewAnnotationFlatten(bytes, spec));
      else {
        const output = await flattenAnnotations(bytes, spec);
        await publish(files[2], output.bytes);
        report(output.plan);
      }
      return;
    }
    case "plate-curve":
    case "plate-verify": {
      if (files.length !== (command === "plate-curve" ? 2 : 3)) break;
      const first = tableAt(parseMeasurementFile(await readFile(files[0], "utf8")));
      const options = await readJson(files[files.length - 1]);
      report(
        command === "plate-curve"
          ? calibrateToneRamps(first, options)
          : verifyToneRamps(
              first,
              tableAt(parseMeasurementFile(await readFile(files[1], "utf8"))),
              options
            )
      );
      return;
    }
    case "manifest":
      if (files.length === 1) {
        report(await artworkManifest(await readFile(files[0])));
        return;
      }
      break;
    case "artwork-diff":
      if (files.length === 2 || files.length === 3) {
        report(
          await compareArtwork(
            await readFile(files[0]),
            await readFile(files[1]),
            files[2] ? await readJson(files[2]) : {}
          )
        );
        return;
      }
      break;
    case "impact":
      if (files.length === 4) {
        report(
          await artworkJobImpact(
            await readJson(files[0]),
            files[1],
            await readFile(files[2]),
            await readFile(files[3])
          )
        );
        return;
      }
      break;
    case "spot-proof":
      if (files.length >= 1 && files.length <= 2) {
        report(
          await proofSpotColors(await readFile(files[0]), files[1] ? await readJson(files[1]) : {})
        );
        return;
      }
      break;
    case "navigation":
    case "fields":
      if (files.length === 1) {
        const bytes = await readFile(files[0]);
        report(command === "fields" ? await inspectFields(bytes) : await inspectNavigation(bytes));
        return;
      }
      break;
    case "layers":
      if (files.length >= 1 && files.length <= 2) {
        report(
          await inspectLayers(await readFile(files[0]), files[1] ? await readJson(files[1]) : {})
        );
        return;
      }
      break;
    case "fonts":
      if (files.length >= 1 && files.length <= 2) {
        report(
          await auditDocumentFonts(
            await readFile(files[0]),
            files[1] ? await readJson(files[1]) : {}
          )
        );
        return;
      }
      break;
    case "sfnt":
      if (files.length >= 1 && files.length <= 3) {
        report(
          inspectFontProgram(
            await readFile(files[0]),
            files[1] ?? "",
            files[2] === undefined ? 0 : Number(files[2])
          )
        );
        return;
      }
      break;
    case "icc-probe":
    case "icc-compare": {
      const index = command === "icc-probe" ? 1 : 2;
      if (files.length !== index + 2 && files.length !== index + 3) break;
      const method = files[index + 2] ?? "simplex";
      if (method !== "simplex" && method !== "multilinear")
        throw new Error("Unknown interpolation method");
      const samples = await readJson(files[index + 1]);
      if (
        !Array.isArray(samples) ||
        !samples.every((t) => Array.isArray(t) && t.every((x) => typeof x === "number"))
