import { createHash } from "node:crypto";
import { z } from "zod";
import { parseJob } from "../job.js";
import { planJob } from "../plan.js";
import { selectSheets } from "../reprint.js";
import { binderyTicket, layoutProof } from "../bindery.js";
import { renderJob, type LoadSource } from "../pdf.js";
import { estimateRun } from "../production.js";
import { writeArchive, type Member } from "./tar.js";
import type { Sheet } from "../types.js";

const id = z.string().min(1).max(128);
export const packetSpec = z.strictObject({
  order: id,
  selection: z.unknown().optional(),
  originals: z.boolean().default(false),
  proofs: z.array(id).max(512).default([]),
  run: z
    .strictObject({ copies: z.number().int().positive(), stocks: z.array(z.unknown()).min(1) })
    .optional(),
});
export const sha = (bytes: Uint8Array) => createHash("sha256").update(bytes).digest("hex");
export const encodeJson = (o: unknown) => Buffer.from(JSON.stringify(o, null, 2) + "\n", "utf8");
export function faceDirectory(sheets: Sheet[]) {
  return sheets.map((s, i) => ({
    sheet: s.id,
    signature: s.signature,
    stock: s.stock,
    front: 2 * i + 1,
    back: 2 * i + 2,
    width: s.width,
    height: s.height,
    frontHash: s.frontHash,
    backHash: s.backHash,
  }));
}
export async function makePacket(input: unknown, spec: unknown, loader: LoadSource) {
  const job = parseJob(input),
    r = packetSpec.parse(spec),
    plan = planJob(job);
  const selected = r.selection === undefined ? plan.sheets : selectSheets(plan, r.selection);
  const selectedIds = new Set(selected.map((s) => s.id));
  if (new Set(r.proofs).size !== r.proofs.length || r.proofs.some((id) => !selectedIds.has(id)))
    throw new Error("Proofs must be distinct selected sheets");
  const members: Member[] = [];
  const originals = new Map<string, Uint8Array>();
  const source: LoadSource = async (s) => {
    let bytes = originals.get(s.id);
    if (!bytes) {
      bytes = await loader(s);
      if (sha(bytes) !== s.sha256) throw new Error("Packet original digest differs for " + s.id);
      originals.set(s.id, bytes);
    }
    return bytes;
  };
  const pdf = await renderJob(job, source, r.selection);
  const paths = new Map(
    job.sources.map((s, index) => [s.id, "sources/" + String(index + 1).padStart(4, "0") + ".pdf"])
  );
  const portable = { ...job, sources: job.sources.map((s) => ({ ...s, file: paths.get(s.id)! })) };
  members.push(
    { name: "job.json", bytes: encodeJson(portable) },
    { name: "request.json", bytes: encodeJson(r) },
    { name: "press.pdf", bytes: pdf },
    { name: "faces.json", bytes: encodeJson(faceDirectory(selected)) },
    { name: "bindery.json", bytes: encodeJson(binderyTicket(plan, r.selection)) }
  );
  if (r.run)
    members.push({
      name: "paper.json",
      bytes: encodeJson(estimateRun(plan, { ...r.run, selection: r.selection })),
    });
  for (const id of r.proofs)
    members.push({
      name: "proofs/" + id + ".svg",
      bytes: Buffer.from(layoutProof(plan, id), "utf8"),
    });
  if (r.originals) {
    for (const s of job.sources) members.push({ name: paths.get(s.id)!, bytes: await source(s) });
  }
  members.sort((a, b) => (a.name < b.name ? -1 : 1));
  const manifest = {
    version: 1,
    order: r.order,
    job: job.id,
    fingerprint: plan.fingerprint,
    originals: r.originals,
    sheets: selected.length,
    files: members.map((f) => ({ name: f.name, bytes: f.bytes.length, sha256: sha(f.bytes) })),
  };
  const manifestBytes = encodeJson(manifest);
  return {
    manifest,
    digest: sha(manifestBytes),
    archive: writeArchive([{ name: "manifest.json", bytes: manifestBytes }, ...members]),
  };
}
