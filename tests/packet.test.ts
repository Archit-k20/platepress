import { expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { makePacket } from "../src/packet/build.js";
import { verifyPacket } from "../src/packet/verify.js";
import { comparePackets } from "../src/packet/compare.js";
import { readArchive, writeArchive } from "../src/packet/tar.js";
import { planJob } from "../src/plan.js";
const read = (name: string) => readFileSync(new URL("../examples/" + name, import.meta.url));
const job = () => JSON.parse(read("fold-check/job.json").toString()),
  order = () => JSON.parse(read("packet/order.json").toString());
const load = async () => read("fold-check/target.pdf");

it("compares physical faces independently of their PDF page positions after a selection change", async () => {
  const j = job(),
    p = planJob(j),
    q = order();
  const full = await makePacket(j, q, load);
  const partial = await makePacket(
    j,
    { ...q, proofs: [], selection: { fingerprint: p.fingerprint, sheets: ["S001-02"] } },
    load
  );
  const delta = await comparePackets(full.archive, partial.archive);
  expect(delta.forms).toMatchObject({
    unchanged: ["S001-02"],
    removed: ["S001-01", "S001-03"],
    moved: [{ sheet: "S001-02", oldFront: 3, newFront: 1 }],
    changedFaces: [],
  });
  expect(delta.reprint).toBeNull();
  expect(delta.paper.stocks[0].required).toBeLessThan(0);
});
it("produces a reprint selection pinned to the revised release and reports its changed sides", async () => {
  const j = job(),
    q = { order: "R" };
  const a = await makePacket(j, q, load);
  j.stocks[0].creepPerSheet += 25;
  const b = await makePacket(j, q, load);
  const delta = await comparePackets(a.archive, b.archive);
  expect(delta.reprint).toEqual({
    fingerprint: planJob(j).fingerprint,
    sheets: ["S001-02", "S001-03"],
  });
  expect(delta.forms.changedFaces).toHaveLength(4);
});
it("rebuilds the actual press PDF from a portable packet and produces byte-identical repeated releases", async () => {
  const q = await makePacket(job(), order(), load);
  expect((await makePacket(job(), order(), load)).archive.equals(q.archive)).toBe(true);
  expect(await verifyPacket(q.archive, q.digest, true)).toMatchObject({
    pages: 6,
    sheets: 3,
    originals: true,
    rebuilt: true,
  });
  const files = readArchive(q.archive),
    j = JSON.parse(files.get("job.json")!.toString());
  expect(files.has(j.sources[0].file)).toBe(true);
  expect(JSON.parse(files.get("paper.json")!.toString()).copies).toBe(120);
});
it("carries only selected forms and identifies the previously printed neighbors at the bindery", async () => {
  const j = job(),
    p = planJob(j),
    r = { order: "single", selection: { fingerprint: p.fingerprint, sheets: ["S001-02"] } };
  const q = await makePacket(j, r, load);
  expect(await verifyPacket(q.archive)).toMatchObject({ pages: 2, sheets: 1, originals: false });
  const ticket = JSON.parse(readArchive(q.archive).get("bindery.json")!.toString());
  expect(ticket.gatherings[0].requiresExisting).toEqual(["S001-01", "S001-03"]);
  await expect(verifyPacket(q.archive, undefined, true)).rejects.toThrow(/originals/);
  await expect(makePacket(j, { ...r, proofs: ["S001-01"] }, load)).rejects.toThrow(/selected/);
});
it("detects a damaged payload, an unrelated manifest digest and an interrupted archive", async () => {
  const q = await makePacket(job(), order(), load);
  await expect(verifyPacket(q.archive, "0".repeat(64))).rejects.toThrow(/digest/);
  const bad = Buffer.from(q.archive),
    files = readArchive(bad);
  files.get("press.pdf")![10] ^= 32;
  await expect(verifyPacket(bad)).rejects.toThrow(/press.pdf/);
  expect(() => readArchive(q.archive.subarray(0, -512))).toThrow(/Incomplete/);
  const corrupt = Buffer.from(q.archive);
  corrupt[8] ^= 1;
  expect(() => readArchive(corrupt)).toThrow(/checksum/);
});
it("handles block-aligned members, duplicate case-folded names and explicit empty file payloads", () => {
  const fixtures = [
    { name: "a", bytes: Buffer.alloc(512, 7) },
    { name: "b", bytes: Buffer.alloc(0) },
    { name: "c", bytes: Buffer.alloc(513, 13) },
  ];
  const result = readArchive(writeArchive(fixtures));
  for (const f of fixtures) expect(result.get(f.name)).toEqual(f.bytes);
  expect(() => writeArchive([...fixtures, { name: "A", bytes: Buffer.alloc(0) }])).toThrow(
    /Duplicate/
  );
});
