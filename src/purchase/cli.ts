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
    return report(issueOrders(await readJson(args[0]), await readJson(args[1])));
  if (cmd === "desk" && (args.length === 1 || args.length === 2))
    return report(receivingDesk(await readJson(args[0]), args[1]));
  if (cmd === "post" && args.length === 2)
    return report(postPurchaseStock(await readJson(args[1]), await readJson(args[0])));
  if (cmd === "match" && args.length === 2)
    return report(matchInvoices(await readJson(args[0]), await readJson(args[1])));
  if (cmd === "source" && args.length === 4)
    return report(
      sourcePrintRun(
        planJob(await readJson(args[0])),
        await readJson(args[1]),
        await readJson(args[2]),
        await readJson(args[3])
      )
    );
  throw new Error("Invalid purchase arguments\n" + purchaseHelp);
}
