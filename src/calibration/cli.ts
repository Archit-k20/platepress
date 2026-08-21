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
