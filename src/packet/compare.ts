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
