#!/usr/bin/env node
import { readJson as json, report, publish, readSource } from "./cli-io.js";
import { readFile, realpath } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { planJob } from "./plan.js";
import { renderJob } from "./pdf.js";
import { inspectPdf } from "./inspect.js";
import { comparePlans, selectSheets } from "./reprint.js";
import { binderyTicket, layoutProof } from "./bindery.js";
import { estimateRun, reconcileRun } from "./production.js";
import { planGang } from "./gang.js";
import { renderGang } from "./gang-pdf.js";
import { recoverRevision } from "./recovery.js";

const help = `Platepress — folded signatures, preflight, press handoff
  platepress inspect source.pdf
  platepress plan job.json
  platepress proof job.json sheet-id output.svg
  platepress render job.json output.pdf [selection.json]
  platepress select job.json selection.json
  platepress diff previous.json revised.json
  platepress bindery job.json [selection.json]
  platepress estimate job.json run.json
  platepress reconcile job.json log.json
  platepress gang-plan job.json press.json
  platepress gang-render job.json press.json output.pdf
  platepress recover previous.json revised.json press-log.json required-copies
  platepress reference --help       Paper grades, signature presets and press tolerance tables
  platepress purchase --help        Paper offers, purchase orders, receiving and invoices
  platepress binding --help         Book construction, cover dies and gathering inspection
  platepress costing --help         Quantity breaks, job costs, timecards and commercial quotes
  platepress dispatch --help        Carton loads, pallet patterns and sealed deliveries
  platepress trace --help           Physical production stacks and customer lot tracing
  platepress packet --help          Portable press packets, verification and offline rebuilding
  platepress schedule --help        Finite-capacity press and bindery scheduling
  platepress preflight --help       PDF artwork inspection and production diagnostics
  platepress calibration --help     Press registration targets, measurement and correction

JSON reports go to stdout. Output files are created only when the destination is free.
Dimensions in a job are integer micrometres. Source paths are relative to the job directory.`;

async function main(args: string[]) {
  const [command, ...files] = args;
  if (command === "packet") return (await import("./packet/cli.js")).runPacketCli(files);
  if (command === "trace") return (await import("./trace/cli.js")).runTraceCli(files);
  if (command === "dispatch") return (await import("./dispatch/cli.js")).runDispatchCli(files);
  if (command === "costing") return (await import("./estimating/cli.js")).runCostingCli(files);
  if (command === "binding") return (await import("./binding/cli.js")).runBindingCli(files);
  if (command === "purchase") return (await import("./purchase/cli.js")).runPurchaseCli(files);
  if (command === "reference") {
    const group = await import("./reference/cli.js");
    if (!files.length || files[0] === "--help") return console.log(group.referenceHelp());
    return group.runReferenceCli(files);
  }
  if (command === "schedule") return (await import("./schedule/cli.js")).runScheduleCli(files);
  if (command === "calibration")
    return (await import("./calibration/cli.js")).runCalibrationCli(files);
  if (command === "preflight") {
    const group = await import("./preflight/cli.js");
    if (!files.length || files[0] === "--help") return console.log(group.preflightHelp);
    return group.runPreflightCli(files);
  }
  if (command === "--help" || command === "-h") {
    console.log(help);
    return;
  }
  const counts: Record<string, [number, number]> = {
    inspect: [1, 1],
    plan: [1, 1],
    proof: [3, 3],
    render: [2, 3],
    select: [2, 2],
    diff: [2, 2],
    bindery: [1, 2],
    estimate: [2, 2],
    reconcile: [2, 2],
    "gang-plan": [2, 2],
    "gang-render": [3, 3],
    recover: [4, 4],
  };
  const limits = Object.hasOwn(counts, command) ? counts[command] : undefined;
  if (!limits || files.length < limits[0] || files.length > limits[1]) {
    throw new Error("Invalid command or arguments.\n" + help);
  }
  if (command === "inspect") return report(await inspectPdf(await readFile(files[0])));
  const input = await json(files[0]);
  if (command === "gang-render") {
    const root = await realpath(dirname(resolve(files[0])));
    return publish(
      files[2],
      await renderGang(input, await json(files[1]), (source) => readSource(root, source.file))
    );
  }
  if (command === "render") {
    const root = await realpath(dirname(resolve(files[0])));
    const selection = files[2] ? await json(files[2]) : undefined;
    return publish(
      files[1],
      await renderJob(input, (source) => readSource(root, source.file), selection)
    );
  }
  const plan = planJob(input);
  switch (command) {
    case "plan":
      return report(plan);
    case "proof":
      return publish(files[2], layoutProof(plan, files[1]));
    case "select":
      return report(selectSheets(plan, await json(files[1])));
    case "diff":
      return report(comparePlans(plan, planJob(await json(files[1]))));
    case "bindery":
      return report(binderyTicket(plan, files[1] ? await json(files[1]) : undefined));
    case "estimate":
      return report(estimateRun(plan, await json(files[1])));
    case "reconcile":
      return report(reconcileRun(plan, await json(files[1])));
    case "gang-plan":
      return report(planGang(plan, await json(files[1])));
    case "recover":
      return report(
        recoverRevision(plan, planJob(await json(files[1])), await json(files[2]), Number(files[3]))
      );
  }
}

main(process.argv.slice(2)).catch((error: unknown) => {
  console.error("platepress: " + (error instanceof Error ? error.message : String(error)));
  process.exitCode = 1;
});
