import { expect, it } from "vitest";
import { PDFDocument, PDFName } from "pdf-lib";
import {
  openReview,
  applyReview,
  reviewStatus,
  reviewRevision,
  preflightPdf,
  comparePreflights,
  type ReviewCommand,
  type ReviewFile,
} from "../src/preflight/index.js";
const start = "2026-01-01T00:00:00Z",
  later = "2026-01-02T00:00:00Z",
  end = "2026-01-03T00:00:00Z";
async function source(ops = "0 w 0 0 m 50 50 l S") {
  const doc = await PDFDocument.create({ updateMetadata: false });
  const pg = doc.addPage([100, 200]);
  pg.node.set(PDFName.of("Contents"), doc.context.register(doc.context.flateStream(ops)));
  doc.addPage([100, 200]);
  return doc.save();
}
function batch(f: ReviewFile, actor: string, commands: ReviewCommand[], at = start) {
  return { previous: f.history.at(-1)?.id ?? f.caseId, actor, at, commands };
}
it("tracks assignment, independent acceptance, expiration and reopening as ordered transactions", async () => {
  const record = openReview(await preflightPdf(await source()), { forbidSelfAcceptance: true });
  const item = record.case.items.find((x) => x.rule === "hairline")!.id;
  expect(reviewStatus(record, start)).toMatchObject({
    release: false,
    blocked: 1,
    openByOwner: [{ owner: null, count: 1 }],
  });
  const assigned = applyReview(
    record,
    batch(record, "planner", [{ action: "assign", item, owner: "operator" }])
  );
  const req = batch(assigned, "reviewer", [
    { action: "accept", item, reason: "approved minimum stroke proof", expires: end },
  ]);
  expect(() => applyReview(assigned, { ...req, actor: "operator" })).toThrow(/own finding/);
  const accepted = applyReview(assigned, req);
  expect(reviewStatus(accepted, later).release).toBe(true);
  const expired = reviewStatus(accepted, end);
  expect(expired).toMatchObject({ release: false, openByOwner: [{ owner: "operator", count: 1 }] });
  const next = applyReview(
    accepted,
    batch(
      accepted,
      "operator",
      [
        { item, action: "reopen", reason: "new proof requested" },
        { item, action: "reject", reason: "line vanishes at target reduction" },
      ],
      end
    )
  );
  expect(reviewStatus(next, end).items.find((row) => row.item.id === item)?.status).toBe(
    "rejected"
  );
  expect(assigned.history).toHaveLength(1);
});
it("detects tampering, stale writes and backdated actions before publishing the next record", async () => {
  const record = openReview(await preflightPdf(await source())),
    item = record.case.items[0].id;
  const req = batch(
    record,
    "operator",
    [{ item, action: "comment", note: "physical test ready" }],
    end
  );
  const current = applyReview(record, req);
  expect(() => applyReview(current, req)).toThrow(/changed/);
  expect(() =>
    applyReview(current, { ...req, previous: current.history[0].id, at: start })
  ).toThrow(/backdate/);
  expect(() => reviewStatus(current, start)).toThrow(/later/);
  const edit = structuredClone(current);
  edit.history[0].actor = "somebody else";
  expect(() => reviewStatus(edit, end)).toThrow(/hash chain/);
});
it("keeps incomplete or uninspected pages from passing the release gate", async () => {
  const result = await preflightPdf(await source("nonsense"), "production", { pages: [1] });
  const record = openReview(result, { allowErrorAcceptance: true, required: ["info"] });
  const status = reviewStatus(record, start);
  expect(status.blockers).toHaveLength(2);
  expect(status.release).toBe(false);
  expect(() =>
    applyReview(
      record,
      batch(record, "reviewer", [
        { item: record.case.items[0].id, action: "accept", reason: "customer says fine" },
      ])
    )
  ).toThrow(/incomplete/);
});
it("matches evidence by occurrence for revision review, opens fresh decisions and compares policy semantics", async () => {
  const repeated = "0 w 0 0 m 50 50 l S 0 0 m 50 50 l S";
  const old = await preflightPdf(await source(repeated)),
    newer = await preflightPdf(await source(repeated + " q Q"));
  const record = openReview(old),
    item = record.case.items[0].id;
  const annotated = applyReview(
    record,
    batch(record, "supervisor", [{ item, action: "accept", reason: "reviewed" }])
  );
  const comparison = reviewRevision(annotated, newer, later);
  expect(comparison.sourceChanged).toBe(true);
  expect(comparison.retained).toHaveLength(old.findings.length);
  expect(comparison.newCase.history).toEqual([]);
  expect(comparison.retained.some((v) => v.previousStatus === "accepted")).toBe(true);
  const alternative = await preflightPdf(await source(repeated), {
    name: "production",
    minimumPpi: 73,
  });
  expect(() => reviewRevision(record, alternative, start)).toThrow(/different policy/);
  expect(() => comparePreflights(old, alternative)).toThrow(/same preflight profile/);
});
