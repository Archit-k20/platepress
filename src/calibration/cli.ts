import { readFile } from "node:fs/promises";
import { readJson, publish, report } from "../cli-io.js";
import {
  registrationTarget,
  renderRegistrationTarget,
  measureScan,
  calibrate,
  compareRegistration,
  compensatePdf,
} from "./index.js";
export const calibrationHelp = `  platepress calibration target SPEC
  platepress calibration print SPEC OUTPUT.pdf
  platepress calibration measure SPEC SCAN.pgm OPTIONS
  platepress calibration fit SPEC SAMPLE
  platepress calibration drift SPEC BEFORE AFTER
  platepress calibration correct SPEC SOURCE.pdf SAMPLES OUTPUT.pdf`;
export async function runCalibrationCli(args: string[]) {
  const [cmd, ...files] = args;
  if (!cmd || cmd === "--help") {
    console.log(calibrationHelp);
    return;
  }
  const sizes: Record<string, number> = {
    target: 1,
    print: 2,
    measure: 3,
    fit: 2,
    drift: 3,
    correct: 4,
  };
  if (!Object.hasOwn(sizes, cmd) || files.length !== sizes[cmd]) throw new Error(calibrationHelp);
  const spec = await readJson(files[0]);
  switch (cmd) {
    case "target":
      return report(registrationTarget(spec));
    case "print":
      return publish(files[1], await renderRegistrationTarget(spec));
    case "measure":
      return report(measureScan(spec, await readFile(files[1]), await readJson(files[2])));
    case "fit":
      return report(calibrate(spec, await readJson(files[1])));
    case "drift":
      return report(compareRegistration(spec, await readJson(files[1]), await readJson(files[2])));
    case "correct": {
      const samples = await readJson(files[2]);
      if (!Array.isArray(samples)) throw new Error("SAMPLES must be an array of face measurements");
      return publish(files[3], await compensatePdf(await readFile(files[1]), spec, samples));
    }
  }
}
