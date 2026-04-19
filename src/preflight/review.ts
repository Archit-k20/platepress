import { z } from "zod";
import { receiptHash } from "./fingerprint.js";
import type { Finding, PreflightReport, Severity } from "./model.js";

const hash = z.string().regex(/^[0-9a-f]{64}$/);
const label = z.string().trim().min(1).max(256);
const instant = z.iso.datetime({ offset: true });
const checkedTime = (s: string) => new Date(instant.parse(s)).getTime();
const severity = z.enum(["info", "warning", "error"]);
const itemSchema = z.strictObject({
  id: hash,
  rule: z.string(),
  page: z.number().int().min(1).nullable(),
  path: z.string(),
  offset: z.number().int().nonnegative().nullable(),
  level: severity,
  message: z.string(),
  evidence: z.record(z.string(), z.union([z.number(), z.boolean(), z.string(), z.null()])),
  occurrence: z.number().int().min(1),
});
const operationSchema = z.discriminatedUnion("action", [
  z.strictObject({ action: z.literal("assign"), item: hash, owner: label }),
  z.strictObject({
    action: z.literal("comment"),
    item: hash,
    note: z.string().trim().min(1).max(2000),
  }),
  z.strictObject({
    action: z.literal("accept"),
    item: hash,
    reason: z.string().trim().min(1).max(2000),
    expires: instant.optional(),
  }),
  z.strictObject({
    action: z.literal("reject"),
    item: hash,
    reason: z.string().trim().min(1).max(2000),
  }),
  z.strictObject({
    action: z.literal("reopen"),
    item: hash,
    reason: z.string().trim().min(1).max(2000),
  }),
]);
const reviewPolicy = z.strictObject({
  required: z.array(severity).min(1).default(["warning", "error"]),
  allowErrorAcceptance: z.boolean().default(false),
  requireAllPages: z.boolean().default(true),
  forbidSelfAcceptance: z.boolean().default(false),
});
const immutableSchema = z.strictObject({
  format: z.literal(1),
  source: hash,
  profile: label,
  policyId: hash,
  pageCount: z.number().int().nonnegative(),
  pages: z.array(z.number().int().min(1)),
  complete: z.boolean(),
  reviewPolicy: reviewPolicy,
  items: z.array(itemSchema),
});
const batchSchema = z.strictObject({
  previous: hash,
  actor: label,
  at: instant,
  commands: z.array(operationSchema).min(1).max(4096),
  id: hash,
});
const fileSchema = z.strictObject({
  case: immutableSchema,
  caseId: hash,
  history: z.array(batchSchema).max(100000),
});
export type ReviewFile = z.infer<typeof fileSchema>;
export type ReviewPolicy = z.input<typeof reviewPolicy>;
export type ReviewCommand = z.input<typeof operationSchema>;
type ReviewItem = z.infer<typeof itemSchema>;
type Action = z.infer<typeof operationSchema>;
interface Activity {
  actor: string;
  at: string;
  action: Action["action"];
  note: string | null;
}
interface Disposition {
  item: ReviewItem;
  owner: string | null;
  status: "open" | "accepted" | "rejected";
  decidedBy: string | null;
  decisionReason: string | null;
  expires: string | null;
  activity: Activity[];
}
function identity(f: Finding) {
  return {
    rule: f.rule,
    page: f.page,
    path: f.path,
    offset: f.offset ?? null,
    level: f.severity,
    message: f.message,
    evidence: f.evidence,
  };
}
function findingItems(findings: Finding[]) {
  const seen = new Map<string, number>();
  return findings.map((f) => {
    const item = identity(f),
      key = receiptHash(item),
      occurrence = (seen.get(key) ?? 0) + 1;
    seen.set(key, occurrence);
    return { ...item, occurrence, id: receiptHash([key, occurrence]) };
  });
}
export function openReview(report: PreflightReport, policy: unknown = {}): ReviewFile {
  const subject = immutableSchema.parse({
    format: 1,
    source: report.facts.sha256,
    profile: report.profile,
    policyId: report.policyId,
    pageCount: report.facts.pageCount,
    pages: report.facts.pages.map((p) => p.number),
    complete: report.complete,
    reviewPolicy: reviewPolicy.parse(policy),
    items: findingItems(report.findings),
  });
  if (
    new Set(subject.pages).size !== subject.pages.length ||
    subject.pages.some((n) => n > subject.pageCount)
  )
    throw new Error("Invalid review page scope");
  return { case: subject, caseId: receiptHash(subject), history: [] };
}
function applyCommand(
  state: Map<string, Disposition>,
  action: Action,
  actor: string,
  at: string,
  policy: z.infer<typeof reviewPolicy>
) {
  const row = state.get(action.item);
  if (!row) throw new Error("Unknown review item " + action.item);
  let note: string | null = null;
  switch (action.action) {
    case "assign":
      if (row.owner === action.owner)
        throw new Error("Item is already assigned to " + action.owner);
      row.owner = action.owner;
