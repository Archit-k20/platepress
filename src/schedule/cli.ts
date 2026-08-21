import { readJson, report, publish } from "../cli-io.js";
import { planJob } from "../plan.js";
import {
  scheduleOrders,
  verifySchedule,
  machineLoad,
  scheduleChanges,
  scheduleCsv,
  printOperations,
  shopActuals,
  payrollTickets,
  recoverSchedule,
  schedulePressure,
  compareCapacity,
} from "./index.js";
export const scheduleHelp = `  platepress schedule plan SPEC
  platepress schedule verify SPEC PROPOSAL
  platepress schedule load SPEC [BUCKET_MINUTES]
  platepress schedule export SPEC OUTPUT.csv
  platepress schedule compare BEFORE_SPEC AFTER_SPEC
  platepress schedule route JOB PROFILE
  platepress schedule actual SPEC SHOP_JOURNAL UTC
  platepress schedule payroll SPEC SHOP_JOURNAL UTC
  platepress schedule recover SPEC SHOP_JOURNAL CHANGES
  platepress schedule pressure SPEC
  platepress schedule capacity SPEC SCENARIOS`;
export async function runScheduleCli(args: string[]) {
  const [cmd, ...files] = args;
  if (!cmd || cmd === "--help") {
    console.log(scheduleHelp);
    return;
  }
  const expected: Record<string, [number, number]> = {
    plan: [1, 1],
    verify: [2, 2],
    load: [1, 2],
    export: [2, 2],
    compare: [2, 2],
