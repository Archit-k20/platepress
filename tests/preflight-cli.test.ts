import { mkdtemp, readFile, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { PDFDocument } from "pdf-lib";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { runPreflightCli } from "../src/preflight/cli.js";
let dir: string;
beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), "platepress-preflight-"));
});
afterEach(async () => {
  vi.restoreAllMocks();
  await rm(dir, { recursive: true, force: true });
});
function output() {
  const lines: string[] = [];
  vi.spyOn(process.stdout, "write").mockImplementation((chunk) => {
    lines.push(String(chunk));
    return true;
  });
  return () => JSON.parse(lines.pop()!);
}
it("uses the public CLI to preview and publish a digest-bound repair then detects its placement impact", async () => {
  const print = output(),
    pdf = await PDFDocument.create({ updateMetadata: false });
  pdf.addPage([100, 150]);
  const bytes = await pdf.save(),
    source = join(dir, "art.pdf"),
    target = join(dir, "copy.pdf"),
    recipe = join(dir, "recipe.json");
  await writeFile(source, bytes);
  await writeFile(
    recipe,
    JSON.stringify({
      version: 1,
      sourceDigest: createHash("sha256").update(bytes).digest("hex"),
      operations: [{ op: "rotate", quarterTurns: 1 }],
    })
  );
  await runPreflightCli(["repair-plan", source, recipe]);
  const preview = print();
  expect(preview.changes).toMatchObject([{ kind: "rotate", page: 1, after: 90 }]);
  await runPreflightCli(["repair", source, recipe, target]);
  expect(print()).toEqual(preview);
  await expect(runPreflightCli(["repair", source, recipe, target])).rejects.toThrow();
  await runPreflightCli(["artwork-diff", source, target]);
  expect(print()).toMatchObject({ physicalChanges: [1] });
  expect(await readFile(source)).toEqual(Buffer.from(bytes));
});
it("publishes a new review head, replays it and refuses subsequent updates from a stale head", async () => {
  const print = output(),
    pdf = await PDFDocument.create({ updateMetadata: false });
  pdf.addPage([100, 150]);
  const art = join(dir, "source.pdf"),
    record = join(dir, "initial.json"),
    updated = join(dir, "updated.json"),
    batch = join(dir, "batch.json");
  await writeFile(art, await pdf.save());
  await runPreflightCli(["review-open", art, "production", record]);
  const opened = print(),
    file = JSON.parse(await readFile(record, "utf8")),
    at = "2026-03-04T09:00:00Z";
  await writeFile(
    batch,
    JSON.stringify({
      previous: opened.caseId,
      actor: "operator",
      at,
      commands: [{ action: "comment", item: file.case.items[0].id, note: "intentional blank" }],
    })
  );
  await runPreflightCli(["review-apply", record, batch, updated]);
  const head = print().head;
  await runPreflightCli(["review-status", updated, at]);
  expect(print()).toMatchObject({ head, release: true });
  await expect(
    runPreflightCli(["review-apply", updated, batch, join(dir, "stale.json")])
  ).rejects.toThrow(/changed/);
});
it("runs the provided measurement examples through grading gates from their on-disk format", async () => {
  const print = output();
  await runPreflightCli([
    "compare-charts",
    "examples/preflight/press-target.ti3",
    "examples/preflight/press-reading.ti3",
    "examples/preflight/proof-tolerance.json",
  ]);
  const grade = print();
  expect(grade.verdict).toBe("fail");
  expect(
    grade.gates.find(
      (g: { group: string; metric: string }) =>
        g.group === "neutral ramp" && g.metric === "maxAbsoluteLightness"
    ).observed
  ).toBeCloseTo(4.3);
});
