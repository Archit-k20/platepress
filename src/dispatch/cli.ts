import { readJson, report } from "../cli-io.js";
import { planJob } from "../plan.js";
import { bookBlock } from "../binding/structure.js";
import {
  bookProduct,
  planParcels,
  weighManifest,
  buildPallets,
  packageList,
  splitDelivery,
  transitDesk,
  packingDiagram,
} from "./index.js";
const help = `Packing and dispatch
  platepress dispatch product JOB MATERIALS PACKAGING
  platepress dispatch fit PRODUCT CARTON COPIES
  platepress dispatch plan SHIPMENT
  platepress dispatch weigh SHIPMENT CONTENTS
  platepress dispatch pallet SHIPMENT CONTENTS DECK
  platepress dispatch labels SHIPMENT CONTENTS DECK
  platepress dispatch split SHIPMENT CONTENTS DECK STOPS
  platepress dispatch transit SHIPMENT CONTENTS DECK JOURNAL [UTC]`;
export async function runDispatchCli([cmd, ...args]: string[]) {
  if (!cmd || cmd === "--help") return console.log(help);
  const arity: Record<string, number> = {
    product: 3,
    fit: 3,
    plan: 1,
    weigh: 2,
    pallet: 3,
    labels: 3,
    split: 4,
    transit: 4,
  };
  if (
    !Object.hasOwn(arity, cmd) ||
    (args.length !== arity[cmd] && !(cmd === "transit" && args.length === 5))
  )
    throw new Error("Invalid dispatch arguments\n" + help);
  const a = await readJson(args[0]);
  if (cmd === "plan") return report(planParcels(a));
  const b = await readJson(args[1]);
  if (cmd === "weigh") return report(weighManifest(a, b));
  if (cmd === "fit") return report(packingDiagram(a, b, Number(args[2])));
  const c = await readJson(args[2]);
  if (cmd === "product") return report(bookProduct(bookBlock(planJob(a), b), c));
  const run = buildPallets(a, b, c);
  if (cmd === "pallet") return report(run);
  if (cmd === "labels") return report(packageList(run));
  const d = await readJson(args[3]);
  return report(cmd === "split" ? splitDelivery(run, d) : transitDesk(run, d, args[4]));
}
