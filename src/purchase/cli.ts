import { readJson, report } from "../cli-io.js";
import { planJob } from "../plan.js";
import {
  quoteBasket,
  issueOrders,
  receivingDesk,
  postPurchaseStock,
  matchInvoices,
  sourcePrintRun,
} from "./index.js";
export const purchaseHelp = `Paper procurement
  platepress purchase quote REQUEST
  platepress purchase order REQUEST SELECTION
  platepress purchase desk RECEIVING [UTC]
  platepress purchase post RECEIVING STOCK_LEDGER
  platepress purchase match RECEIVING INVOICES
  platepress purchase source JOB LEDGER RUN SOURCING`;

export async function runPurchaseCli([cmd, ...args]: string[]) {
  if (!cmd || cmd === "--help") return console.log(purchaseHelp);
  if (cmd === "quote" && args.length === 1) return report(quoteBasket(await readJson(args[0])));
  if (cmd === "order" && args.length === 2)
