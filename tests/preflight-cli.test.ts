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
