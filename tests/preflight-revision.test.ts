import { createHash } from "node:crypto";
import { PDFDocument, PDFName, PDFString } from "pdf-lib";
import { expect, it } from "vitest";
import {
  artworkJobImpact,
  artworkManifest,
  compareArtwork,
  compareArtworkManifests,
  preflightJob,
} from "../src/preflight/index.js";
import { planJob } from "../src/plan.js";
import { selectSheets } from "../src/reprint.js";
function digest(bytes: Uint8Array) {
  return createHash("sha256").update(bytes).digest("hex");
}
async function book(
  values: number[],
  options: {
    flate?: boolean;
    font?: string;
    title?: string;
    trim?: number;
    extra?: boolean;
    intent?: string;
  } = {}
) {
  const pdf = await PDFDocument.create({ updateMetadata: false }),
    c = pdf.context;
  if (options.extra) c.register(c.obj({ Unused: PDFString.of("unused") }));
  const font = c.register(
    c.obj({ Type: "Font", Subtype: "Type1", BaseFont: options.font ?? "Courier" })
  );
  pdf.setTitle(options.title ?? "job");
  for (const v of values) {
    const page = pdf.addPage([144, 216]),
      ops = "0 " + v + " m 50 75 l S";
    const stream = options.flate ? c.flateStream(ops) : c.stream(ops);
    page.node.set(PDFName.of("Contents"), c.register(stream));
    page.node.set(PDFName.of("Resources"), c.obj({ Font: { Body: font } }));
    if (options.trim !== undefined) page.setTrimBox(0, 0, options.trim, 216);
  }
  if (options.intent)
    pdf.catalog.set(
      PDFName.of("OutputIntents"),
      c.obj([
        c.register(
          c.obj({ Type: "OutputIntent", OutputConditionIdentifier: PDFString.of(options.intent) })
        ),
      ])
    );
  return pdf.save();
}
function job(bytes: Uint8Array, pages: number) {
  return {
    id: "review",
    version: 1,
    trim: { width: 50800, height: 76200 },
    fit: "exact",
    sources: [{ id: "src", file: "src.pdf", pages, sha256: digest(bytes) }],
    stocks: [{ id: "body", width: 105000, height: 80000, maxSheets: 1 }],
    sections: [{ id: "main", stock: "body", source: "src", ranges: [{ first: 1, last: pages }] }],
  };
}
it("produces the same local page dependency digest across object renumbering, metadata and lossless compression", async () => {
  const before = await book([3, 5]),
    after = await book([3, 5], { flate: true, extra: true, title: "renamed" });
  const diff = await compareArtwork(before, after);
  expect(diff.before).not.toBe(diff.after);
  expect(diff.physicalChanges).toEqual([]);
  expect(diff.matches.map((x) => x.reason)).toEqual(["artwork", "artwork"]);
});
it("keeps page identity on insertions and detects changed geometry independently of the content stream", async () => {
  const before = await book([1, 2, 3]),
    newer = await book([90, 1, 2, 3]);
  const diff = await compareArtwork(before, newer);
  expect(diff.added).toEqual([1]);
  expect(diff.matches.map((x) => x.moved)).toEqual([false, false, false]);
  expect(diff.physicalChanges).toEqual([1, 2, 3, 4]);
  const size = await compareArtwork(before, await book([1, 2, 3], { trim: 142 }));
  expect(size.matches[0]).toMatchObject({ reason: "content", changed: ["geometry"] });
});
it("recognizes edited resources, print intent changes and explicitly supplied alignments", async () => {
  const a = await artworkManifest(await book([4, 8]));
  const b = await artworkManifest(await book([5, 8], { font: "Times-Roman", intent: "B" }));
  const diff = compareArtworkManifests(a, b, { pairs: [{ before: 1, after: 1 }] });
  expect(diff.matches[0]).toMatchObject({ reason: "operator", changed: ["content", "resources"] });
  expect(diff.changedDocumentDependencies).toEqual(["output intents"]);
  expect(() =>
    compareArtworkManifests(a, b, {
      pairs: [
        { before: 1, after: 1 },
        { before: 1, after: 2 },
      ],
    })
  ).toThrow(/repeated/);
});
it("creates a revised-plan reprint request only for structurally changed physical pages", async () => {
  const before = await book([1, 2, 3, 4, 5, 6, 7, 8]),
    after = await book([1, 2, 3, 4, 99, 6, 7, 8]);
  const result = await artworkJobImpact(job(before, 8), "src", before, after);
  expect(result.physicalChanges).toEqual([5]);
  expect(result.affectedSheets).toHaveLength(1);
  expect(result.panels.filter((p) => p.disposition === "changed")).toMatchObject([
    { sourcePage: 5 },
  ]);
  expect(selectSheets(planJob(result.replacementJob), result.reprint).map((s) => s.id)).toEqual(
    result.affectedSheets
  );
  await expect(artworkJobImpact(job(before, 8), "src", after, after)).rejects.toThrow(
    /Original artwork/
  );
});
it("reports dangling source pages before offering a replacement job", async () => {
  const before = await book([1, 2, 3, 4]),
    after = await book([1, 2]);
  const result = await artworkJobImpact(job(before, 4), "src", before, after);
  expect(result).toMatchObject({ replacementJob: null, reprint: null, pagesNeedingRemap: [3, 4] });
});
it("checks source digests and restricts preflight job findings to sheet selections", async () => {
  const bytes = await book([1, 2, 3, 4, 5, 6, 7, 8]),
    spec = job(bytes, 8),
    plan = planJob(spec);
  const report = await preflightJob(spec, async () => bytes, "production", {
    fingerprint: plan.fingerprint,
    sheets: [plan.sheets[0].id],
  });
  expect(report.sources[0].inspected).toEqual([1, 2, 3, 4]);
  expect(report.sources[0].error).toBe(null);
  const mismatch = await preflightJob(spec, async () => await book([9]));
  expect(mismatch.pass).toBe(false);
  expect(mismatch.sources[0].error).toMatch(/digest mismatch/);
});
