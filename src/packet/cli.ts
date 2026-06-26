import { dirname, resolve } from "node:path";
import { readFile, realpath } from "node:fs/promises";
import { readJson, readSource, report, publish } from "../cli-io.js";
import { makePacket } from "./build.js";
import { verifyPacket } from "./verify.js";
import { comparePackets } from "./compare.js";
const help = `Production handoff packets
  platepress packet pack JOB REQUEST OUTPUT.tar
  platepress packet verify INPUT.tar [MANIFEST_SHA256]
  platepress packet rebuild INPUT.tar [MANIFEST_SHA256]
  platepress packet compare PREVIOUS.tar REVISED.tar`;
export async function runPacketCli([cmd, ...args]: string[]) {
  if (!cmd || cmd === "--help") return console.log(help);
  if (cmd === "compare" && args.length === 2) {
    const [previous, revised] = await Promise.all(args.map((f) => readFile(f)));
    return report(await comparePackets(previous, revised));
  }
  if (cmd === "pack" && args.length === 3) {
    const root = await realpath(dirname(resolve(args[0])));
    const packet = await makePacket(await readJson(args[0]), await readJson(args[1]), (s) =>
      readSource(root, s.file)
    );
    await publish(args[2], packet.archive);
    return report({ file: args[2], digest: packet.digest, manifest: packet.manifest });
  }
  if ((cmd === "verify" || cmd === "rebuild") && (args.length === 1 || args.length === 2))
    return report(await verifyPacket(await readFile(args[0]), args[1], cmd === "rebuild"));
  throw new Error("Invalid packet arguments\n" + help);
}
