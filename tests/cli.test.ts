import { afterAll, beforeAll, expect, it } from "vitest";
import { promisify } from "node:util";
import { execFile } from "node:child_process";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
const exec = promisify(execFile);
const root = fileURLToPath(new URL("../", import.meta.url));
const example = join(root, "examples", "fold-check");
const job = join(example, "job.json");
let work: string, build: string, entry: string;
beforeAll(async () => {
  work = await mkdtemp(join(tmpdir(), "platepress-io-"));
  build = await mkdtemp(join(root, ".test-cli-"));
  const tsc = createRequire(import.meta.url).resolve("typescript/bin/tsc");
  // The package build type-checks and emits declarations. These process-level
  // tests need only an isolated executable, including on a clean checkout.
  await exec(process.execPath, [
    tsc,
    "--project",
    join(root, "tsconfig.json"),
    "--outDir",
    build,
    "--noCheck",
    "--declaration",
    "false",
  ]);
  entry = join(build, "cli.js");
}, 30000);
afterAll(async () => {
  if (work) await rm(work, { recursive: true, force: true });
  if (build) await rm(build, { recursive: true, force: true });
});
function run(...args: string[]) {
  return exec(process.execPath, [entry, ...args], { cwd: work });
}
it("runs the compiled CLI end to end with a real PDF job and a source-relative reprint", async () => {
  const plan = JSON.parse((await run("plan", job)).stdout);
  const selection = join(work, "target.json");
  await writeFile(
    selection,
    JSON.stringify({
      fingerprint: plan.fingerprint,
      pages: [{ section: "sequence", first: 6, last: 6 }],
    })
  );
  const output = join(work, "partial.pdf");
  await run("render", job, output, selection);
  const report = JSON.parse((await run("inspect", output)).stdout);
  expect(report.pages).toBe(2);
  const ticket = JSON.parse((await run("bindery", job, selection)).stdout);
  expect(ticket.gatherings[0]).toMatchObject({
    nestOutsideIn: ["S001-03"],
    requiresExisting: ["S001-01", "S001-02"],
  });
}, 15000);
it("keeps a pre-existing destination intact under concurrent publication", async () => {
  const output = join(work, "layout.svg");
  const writes = await Promise.allSettled([
    run("proof", job, "S001-01", output),
    run("proof", job, "S001-02", output),
  ]);
  expect(writes.filter((r) => r.status === "fulfilled")).toHaveLength(1);
  const original = await readFile(output, "utf8");
  await expect(run("render", job, output)).rejects.toThrow();
  expect(await readFile(output, "utf8")).toBe(original);
}, 15000);
it("rejects a source path escaping the job directory before publishing", async () => {
  const input = JSON.parse(await readFile(job, "utf8"));
  input.sources[0].file = resolve(example, "target.pdf");
  const file = join(work, "bad.json");
  await writeFile(file, JSON.stringify(input));
  await expect(run("render", file, join(work, "bad.pdf"))).rejects.toThrow(/relative source path/);
  await expect(readFile(join(work, "bad.pdf"))).rejects.toThrow();
});
it("reports malformed JSON and unknown commands as command failures", async () => {
  const file = join(work, "invalid.json");
  await writeFile(file, "{");
  await expect(run("plan", file)).rejects.toThrow(/Reading/);
  await expect(run("constructor", file)).rejects.toThrow(/Invalid command/);
});
