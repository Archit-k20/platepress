import { dirname, resolve } from "node:path";
import { realpath } from "node:fs/promises";
import { readJson, publish, report, readSource } from "../cli-io.js";
import { planJob } from "../plan.js";
import {
  bookBlock,
  coverLayout,
  coverProof,
  dieDrawing,
  renderCover,
  collatingMarks,
  renderMarkedSignatures,
  inspectGather,
} from "./index.js";

const help = `Book construction and collating
  platepress binding block JOB MATERIALS
  platepress binding layout JOB MATERIALS WRAP
  platepress binding proof JOB MATERIALS WRAP OUTPUT.svg
  platepress binding die JOB MATERIALS WRAP OUTPUT.pdf
  platepress binding render JOB MATERIALS WRAP ARTWORK OUTPUT.pdf
  platepress binding marks JOB MARKING
  platepress binding mark-run JOB MARKING OUTPUT.pdf
  platepress binding check JOB SCAN`;
const counts: Record<string, number> = {
  block: 2,
  layout: 3,
  proof: 4,
  die: 4,
  render: 5,
  marks: 2,
  "mark-run": 3,
  check: 2,
};
export async function runBindingCli([cmd, ...args]: string[]) {
  if (!cmd || cmd === "--help") return console.log(help);
  if (!Object.hasOwn(counts, cmd) || counts[cmd] !== args.length)
    throw new Error("Invalid binding command\n" + help);
  const job = await readJson(args[0]),
    plan = planJob(job),
    spec = await readJson(args[1]);
  if (cmd === "check") return report(inspectGather(plan, spec));
  if (cmd === "marks") return report(collatingMarks(plan, spec));
  if (cmd === "mark-run") {
    const root = await realpath(dirname(resolve(args[0])));
    return publish(
      args[2],
      await renderMarkedSignatures(job, spec, (s) => readSource(root, s.file))
    );
  }
  const block = bookBlock(plan, spec);
  if (cmd === "block") return report(block);
  const layout = coverLayout(block, await readJson(args[2]));
  if (cmd === "layout") return report(layout);
  if (cmd === "proof") return publish(args[3], coverProof(layout));
  if (cmd === "die") return publish(args[3], await dieDrawing(layout));
  const root = await realpath(dirname(resolve(args[3])));
  return publish(
    args[4],
    await renderCover(layout, await readJson(args[3]), (file) => readSource(root, file))
  );
}
