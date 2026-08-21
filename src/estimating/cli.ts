import { planJob } from "../plan.js";
import { report, readJson } from "../cli-io.js";
import {
  estimateCost,
  quantityBreaks,
  costVariance,
  costTimecards,
  costStockIssues,
  prepareQuote,
  quoteDesk,
  allocateGangCosts,
} from "./index.js";
const help = `Production costing and quotes
  platepress costing estimate JOB RATE_CARD COPIES
  platepress costing breaks JOB RATE_CARD QUANTITIES
  platepress costing variance JOB RATE_CARD COPIES ACTUAL
  platepress costing quote JOB RATE_CARD TERMS
  platepress costing desk QUOTE_JOURNAL UTC
  platepress costing timecards TIME_BOOK
  platepress costing issues STOCK_LEDGER VALUATION
  platepress costing pool SHARED_RUN`;
export async function runCostingCli([cmd, ...args]: string[]) {
  if (!cmd || cmd === "--help") return console.log(help);
  if (cmd === "desk" && args.length === 2)
    return report(quoteDesk(await readJson(args[0]), args[1]));
  if (cmd === "pool" && args.length === 1)
    return report(allocateGangCosts(await readJson(args[0])));
  if (cmd === "timecards" && args.length === 1)
    return report(costTimecards(await readJson(args[0])));
  if (cmd === "issues" && args.length === 2)
    return report(costStockIssues(await readJson(args[0]), await readJson(args[1])));
  if (
    !["estimate", "breaks", "variance", "quote"].includes(cmd) ||
    args.length !== (cmd === "variance" ? 4 : 3)
  )
    throw new Error("Invalid costing command\n" + help);
  const plan = planJob(await readJson(args[0])),
    card = await readJson(args[1]);
  if (cmd === "quote") return report(prepareQuote(plan, card, await readJson(args[2])));
  if (cmd === "breaks") return report(quantityBreaks(plan, card, await readJson(args[2])));
  const estimate = estimateCost(plan, card, Number(args[2]));
  return report(cmd === "variance" ? costVariance(estimate, await readJson(args[3])) : estimate);
}
