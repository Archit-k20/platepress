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
    route: [2, 2],
    actual: [3, 3],
    payroll: [3, 3],
    recover: [3, 3],
    pressure: [1, 1],
    capacity: [2, 2],
  };
  const bounds = Object.hasOwn(expected, cmd) ? expected[cmd] : undefined;
  if (!bounds || files.length < bounds[0] || files.length > bounds[1])
    throw new Error(scheduleHelp);
  const spec = await readJson(files[0]);
  switch (cmd) {
    case "actual":
      return report(shopActuals(spec, await readJson(files[1]), files[2]));
    case "payroll":
      return report(payrollTickets(spec, await readJson(files[1]), files[2]));
    case "recover":
      return report(recoverSchedule(spec, await readJson(files[1]), await readJson(files[2])));
    case "pressure":
      return report(schedulePressure(spec));
    case "capacity":
      return report(compareCapacity(spec, await readJson(files[1])));
    case "plan":
      return report(scheduleOrders(spec));
    case "verify":
      return report(verifySchedule(spec, await readJson(files[1])));
    case "load":
      return report(machineLoad(spec, files[1] === undefined ? undefined : Number(files[1])));
    case "export":
      return publish(files[1], scheduleCsv(scheduleOrders(spec)));
    case "compare":
      return report(
        scheduleChanges(scheduleOrders(spec), scheduleOrders(await readJson(files[1])))
      );
    case "route":
      return report(printOperations(planJob(spec), await readJson(files[1])));
  }
}
