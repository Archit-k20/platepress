import { readJson, report } from "../cli-io.js";
import { planJob } from "../plan.js";
import {
  productionTrace,
  pressLogFromTrace,
  shipmentPedigree,
  recallImpact,
  salvageStacks,
  deliveryReconciliation,
} from "./index.js";
const help = `Production lot tracing
  platepress trace inventory JOB STOCK_LEDGER TRAVELER [UTC]
  platepress trace pedigree JOB STOCK_LEDGER TRAVELER CARTON_TAG [UTC]
  platepress trace recall JOB STOCK_LEDGER TRAVELER AFFECTED [UTC]
  platepress trace press-log JOB STOCK_LEDGER TRAVELER COPIES [UTC]
  platepress trace recover OLD_JOB STOCK_LEDGER TRAVELER NEW_JOB RECOVERY [UTC]
  platepress trace deliveries JOB STOCK_LEDGER TRAVELER DISPATCH_EVIDENCE`;
export async function runTraceCli([cmd, ...args]: string[]) {
  if (!cmd || cmd === "--help") return console.log(help);
  if (cmd === "deliveries" && args.length === 4) {
    const [job, ledger, traveler, evidence] = await Promise.all(args.map(readJson));
    return report(deliveryReconciliation(planJob(job), ledger, traveler, evidence));
  }
  const base = cmd === "inventory" ? 3 : cmd === "recover" ? 5 : 4;
  if (
    !["inventory", "pedigree", "recall", "press-log", "recover"].includes(cmd) ||
    args.length < base ||
    args.length > base + 1
  )
    throw new Error("Invalid trace arguments\n" + help);
  const plan = planJob(await readJson(args[0]));
  const t = productionTrace(plan, await readJson(args[1]), await readJson(args[2]), args[base]);
  if (cmd === "inventory") return report(t);
  if (cmd === "recover")
    return report(
      salvageStacks(plan, planJob(await readJson(args[3])), t, await readJson(args[4]))
    );
  if (cmd === "pedigree") return report(shipmentPedigree(t, args[3]));
  if (cmd === "press-log") return report(pressLogFromTrace(plan, t, Number(args[3])));
  return report(recallImpact(t, await readJson(args[3])));
}
