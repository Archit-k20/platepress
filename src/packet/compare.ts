import { readArchive } from "./tar.js";
import { verifyMembers } from "./verify.js";
import { faceDirectory } from "./build.js";
import type { estimateRun } from "../production.js";
import { parseJob } from "../job.js";

type FaceRecord = ReturnType<typeof faceDirectory>[number];
type PaperEstimate = ReturnType<typeof estimateRun>;
async function release(data: Uint8Array) {
  const files = readArchive(data),
    summary = await verifyMembers(files);
  const json = (name: string) => JSON.parse(files.get(name)!.toString("utf8"));
  const faces: FaceRecord[] = json("faces.json");
  const paper: PaperEstimate | null = files.has("paper.json") ? json("paper.json") : null;
  const job = parseJob(json("job.json"));
  return { summary, faces, paper, job };
}
function sheetsDelta(before: FaceRecord[], after: FaceRecord[]) {
  const old = new Map(before.map((s) => [s.sheet, s]));
  const added: string[] = [],
    unchanged: string[] = [],
    moved: { sheet: string; oldFront: number; newFront: number }[] = [];
  const faces: { sheet: string; side: "front" | "back"; oldPage: number; newPage: number }[] = [];
  for (const target of after) {
    const source = old.get(target.sheet);
    if (!source) {
      added.push(target.sheet);
      continue;
    }
    old.delete(target.sheet);
    if (source.frontHash === target.frontHash && source.backHash === target.backHash)
      unchanged.push(target.sheet);
    if (source.front !== target.front)
      moved.push({ sheet: target.sheet, oldFront: source.front, newFront: target.front });
    for (const side of ["front", "back"] as const) {
      if (
        source[side === "front" ? "frontHash" : "backHash"] !==
        target[side === "front" ? "frontHash" : "backHash"]
      )
        faces.push({ sheet: target.sheet, side, oldPage: source[side], newPage: target[side] });
    }
  }
  return { added, removed: [...old.keys()], unchanged, moved, changedFaces: faces };
}
function paperDelta(before: PaperEstimate | null, after: PaperEstimate | null) {
  if (!before || !after)
    return {
      status: before ? "estimate-removed" : after ? "estimate-added" : "unspecified",
      stocks: [],
    };
  const old = new Map(before.stocks.map((s) => [s.stock, s])),
    updated = new Map(after.stocks.map((s) => [s.stock, s]));
  const stocks = [...new Set([...old.keys(), ...updated.keys()])].sort().flatMap((stock) => {
    const a = old.get(stock),
      b = updated.get(stock);
    const required = (b?.required ?? 0) - (a?.required ?? 0),
      packs = (b?.buyPacks ?? 0) - (a?.buyPacks ?? 0);
    const spoilage = (b?.spoilage ?? 0) - (a?.spoilage ?? 0),
      setup = (b?.setup ?? 0) - (a?.setup ?? 0);
    if (!required && !packs && !spoilage && !setup) return [];
    return [{ stock, required, packs, spoilage, setup }];
  });
  return { status: "compared", beforeCopies: before.copies, afterCopies: after.copies, stocks };
}
export async function comparePackets(prior: Uint8Array, next: Uint8Array) {
  const a = await release(prior),
    b = await release(next);
  if (a.job.id !== b.job.id || a.summary.order !== b.summary.order)
    throw new Error("Packet revisions must name the same job and order");
  const old = new Map(a.job.sources.map((s) => [s.id, s])),
    sources: { id: string; change: "added" | "replaced" | "removed" }[] = [];
  for (const s of b.job.sources) {
    const prev = old.get(s.id);
    old.delete(s.id);
    if (!prev) sources.push({ id: s.id, change: "added" });
    else if (prev.sha256 !== s.sha256) sources.push({ id: s.id, change: "replaced" });
  }
  for (const id of old.keys()) sources.push({ id, change: "removed" });
  const forms = sheetsDelta(a.faces, b.faces);
  const revised = new Set([...forms.added, ...forms.changedFaces.map((f) => f.sheet)]);
  const sheets = b.faces.filter((f) => revised.has(f.sheet)).map((f) => f.sheet);
  return {
    order: a.summary.order,
    job: a.job.id,
    previousDigest: a.summary.manifestDigest,
    newDigest: b.summary.manifestDigest,
    sources,
    forms,
    paper: paperDelta(a.paper, b.paper),
    reprint: sheets.length ? { fingerprint: b.summary.fingerprint, sheets } : null,
  };
}
