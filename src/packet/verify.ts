import { PDFDocument } from "pdf-lib";
import { z } from "zod";
import { readArchive } from "./tar.js";
import { encodeJson, faceDirectory, packetSpec, sha } from "./build.js";
import { parseJob } from "../job.js";
import { planJob } from "../plan.js";
import { renderJob } from "../pdf.js";
import { selectSheets } from "../reprint.js";
import { binderyTicket, layoutProof } from "../bindery.js";
import { estimateRun } from "../production.js";
import { pt } from "../geometry.js";
const digest = z.string().regex(/^[a-f0-9]{64}$/);
const manifest = z.strictObject({
  version: z.literal(1),
  order: z.string(),
  job: z.string(),
  fingerprint: digest,
  originals: z.boolean(),
  sheets: z.number().int().positive(),
  files: z
    .array(
      z.strictObject({ name: z.string(), bytes: z.number().int().nonnegative(), sha256: digest })
    )
    .max(100000),
});
export async function verifyPacket(data: Uint8Array, expected?: string, rebuild = false) {
  return verifyMembers(readArchive(data), expected, rebuild);
}
export async function verifyMembers(
  files: Map<string, Buffer>,
  expected?: string,
  rebuild = false
) {
  function get(name: string) {
    const b = files.get(name);
    if (!b) throw new Error("Missing packet file " + name);
    return b;
  }
  const header = get("manifest.json"),
    fingerprint = sha(header);
  if (expected && digest.parse(expected) !== fingerprint)
    throw new Error("Manifest digest differs from release record");
  const m = manifest.parse(JSON.parse(header.toString("utf8")));
  const names = new Set(m.files.map((f) => f.name));
  if (names.size !== m.files.length || names.has("manifest.json") || names.size + 1 !== files.size)
    throw new Error("Manifest inventory differs from archive");
  for (const f of m.files) {
    const b = get(f.name);
    if (b.length !== f.bytes || sha(b) !== f.sha256)
      throw new Error("Content digest or length differs for " + f.name);
  }
  const job = parseJob(JSON.parse(get("job.json").toString("utf8"))),
    plan = planJob(job);
  const req = packetSpec.parse(JSON.parse(get("request.json").toString("utf8")));
  const selected = req.selection === undefined ? plan.sheets : selectSheets(plan, req.selection);
  if (
    m.job !== job.id ||
    m.fingerprint !== plan.fingerprint ||
    m.order !== req.order ||
    m.originals !== req.originals ||
    m.sheets !== selected.length
  )
    throw new Error("Release metadata differs from planned production");
  const allowed = new Set(["job.json", "request.json", "press.pdf", "faces.json", "bindery.json"]);
  function check(name: string, bytes: Buffer) {
    allowed.add(name);
    if (!get(name).equals(bytes))
      throw new Error("Packet production record differs from plan: " + name);
  }
  check("faces.json", encodeJson(faceDirectory(selected)));
  check("bindery.json", encodeJson(binderyTicket(plan, req.selection)));
  if (req.run)
    check("paper.json", encodeJson(estimateRun(plan, { ...req.run, selection: req.selection })));
  const ids = new Set(selected.map((s) => s.id));
  for (const id of req.proofs) {
    if (!ids.has(id)) throw new Error("Proof outside planned press run: " + id);
    check("proofs/" + id + ".svg", Buffer.from(layoutProof(plan, id)));
  }
  for (const [i, s] of job.sources.entries()) {
    if (s.file !== "sources/" + String(i + 1).padStart(4, "0") + ".pdf")
      throw new Error("Unexpected portable source filename");
    if (req.originals) {
      allowed.add(s.file);
      if (sha(get(s.file)) !== s.sha256) throw new Error("Source original differs for " + s.id);
    }
  }
  for (const n of names) if (!allowed.has(n)) throw new Error("Unexpected release attachment " + n);
  const bytes = get("press.pdf"),
    doc = await PDFDocument.load(bytes, { updateMetadata: false });
  if (doc.getPageCount() !== selected.length * 2)
    throw new Error("Press PDF page count differs from face directory");
  for (const [i, p] of doc.getPages().entries()) {
    const form = selected[Math.floor(i / 2)],
      box = p.getMediaBox();
    if (
      p.getRotation().angle !== 0 ||
      Math.abs(box.x) > 0.01 ||
      Math.abs(box.y) > 0.01 ||
      Math.abs(box.width - pt(form.width)) > 0.01 ||
      Math.abs(box.height - pt(form.height)) > 0.01
    )
      throw new Error("Press PDF face geometry differs at page " + (i + 1));
  }
  if (rebuild) {
    if (!m.originals) throw new Error("Rebuild needs a packet with source originals");
    const again = await renderJob(job, async (s) => get(s.file), req.selection);
    if (sha(again) !== sha(bytes)) throw new Error("Press artwork differs from rebuilt originals");
  }
  return {
    order: m.order,
    job: m.job,
    fingerprint: m.fingerprint,
    manifestDigest: fingerprint,
    verifiedFiles: names.size,
    sheets: m.sheets,
    pages: doc.getPageCount(),
    originals: m.originals,
    rebuilt: rebuild,
  };
}
