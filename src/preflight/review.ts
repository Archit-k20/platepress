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
      note = action.owner;
      break;
    case "comment":
      note = action.note;
      break;
    case "reopen":
      if (row.status === "open") throw new Error("Cannot reopen an open finding");
      row.status = "open";
      row.decisionReason = null;
      row.decidedBy = null;
      row.expires = null;
      note = action.reason;
      break;
    case "accept":
    case "reject": {
      if (row.status !== "open") throw new Error("Reopen a finding before making another decision");
      if (action.action === "accept") {
        if (row.item.rule === "analysis-incomplete")
          throw new Error("An incomplete scan cannot be accepted");
        if (row.item.level === "error" && !policy.allowErrorAcceptance)
          throw new Error("Policy prohibits accepting errors");
        if (policy.forbidSelfAcceptance && row.owner === actor)
          throw new Error("The assignee cannot accept their own finding");
        if (action.expires && checkedTime(action.expires) <= checkedTime(at))
          throw new Error("Acceptance expires before it is granted");
        row.status = "accepted";
        row.expires = action.expires ?? null;
      } else row.status = "rejected";
      row.decidedBy = actor;
      row.decisionReason = action.reason;
      note = action.reason;
      break;
    }
  }
  row.activity.push({ actor, at, action: action.action, note });
}
function replay(input: unknown) {
  const file = fileSchema.parse(input);
  let head = receiptHash(file.case);
  if (file.caseId !== head) throw new Error("Review case digest mismatch");
  const state = new Map<string, Disposition>();
  for (const item of file.case.items) {
    const { id, occurrence, ...fields } = item;
    if (receiptHash([receiptHash(fields), occurrence]) !== id || state.has(id))
      throw new Error("Review finding ID mismatch or duplicate");
    state.set(id, {
      item,
      owner: null,
      status: "open",
      decidedBy: null,
      decisionReason: null,
      expires: null,
      activity: [],
    });
  }
  let previousTime = -Infinity;
  for (const b of file.history) {
    const { id, ...entry } = b;
    if (entry.previous !== head || receiptHash(entry) !== id)
      throw new Error("Review history hash chain mismatch");
    const time = checkedTime(entry.at);
    if (time < previousTime) throw new Error("Review history goes backward in time");
    previousTime = time;
    for (const op of entry.commands)
      applyCommand(state, op, entry.actor, entry.at, file.case.reviewPolicy);
    head = id;
  }
  return { file, head, previousTime, state };
}
const requestSchema = z.strictObject({
  previous: hash,
  actor: label,
  at: instant,
  commands: z.array(operationSchema).min(1).max(4096),
});
export function applyReview(input: unknown, request: unknown): ReviewFile {
  const { file, head, previousTime, state } = replay(input);
  const change = requestSchema.parse(request);
  if (change.previous !== head) throw new Error("Review changed since this batch was prepared");
  if (checkedTime(change.at) < previousTime) throw new Error("Cannot backdate a review action");
  for (const op of change.commands)
    applyCommand(state, op, change.actor, change.at, file.case.reviewPolicy);
  return { ...file, history: [...file.history, { ...change, id: receiptHash(change) }] };
}
export function reviewStatus(input: unknown, asOf: string) {
  const { file, head, state, previousTime } = replay(input),
    when = checkedTime(asOf);
  if (when < previousTime)
    throw new Error("Review contains actions later than the requested assessment time");
  const blockers: string[] = [];
  if (!file.case.complete) blockers.push("Artwork analysis is incomplete");
  if (file.case.reviewPolicy.requireAllPages && file.case.pages.length !== file.case.pageCount)
    blockers.push("Some document pages were excluded from analysis");
  const levels = new Set<Severity>(file.case.reviewPolicy.required);
  const items = [...state.values()].map((row) => {
    const expired =
      row.status === "accepted" && row.expires !== null && checkedTime(row.expires) <= when;
    const status = expired ? ("expired" as const) : row.status;
    const blocksRelease =
      status === "rejected" || (levels.has(row.item.level) && status !== "accepted");
    return { ...row, status, blocksRelease };
  });
  const blocked = items.filter((row) => row.blocksRelease);
  const openByOwner = new Map<string | null, number>();
  for (const row of blocked) openByOwner.set(row.owner, (openByOwner.get(row.owner) ?? 0) + 1);
  return {
    head,
    asOf,
    source: file.case.source,
    profile: file.case.profile,
    items,
    blockers,
    blocked: blocked.length,
    openByOwner: [...openByOwner].map(([owner, count]) => ({ owner, count })),
    release: !blockers.length && !blocked.length,
  };
}
export function reviewRevision(input: unknown, report: PreflightReport, asOf: string) {
  const { file } = replay(input),
    previous = reviewStatus(file, asOf);
  if (file.case.policyId !== report.policyId)
    throw new Error("Review revision uses a different policy");
  const fresh = openReview(report, file.case.reviewPolicy);
  const oldById = new Map(previous.items.map((row) => [row.item.id, row]));
  const currentIds = new Set(fresh.case.items.map((item) => item.id));
  const sameSource = file.case.source === fresh.case.source;
  return {
    sourceChanged: !sameSource,
    priorHead: previous.head,
    newCase: fresh,
    cleared: previous.items.filter((row) => !currentIds.has(row.item.id)).map((row) => row.item),
    introduced: fresh.case.items.filter((item) => !oldById.has(item.id)),
    retained: fresh.case.items.flatMap((item) => {
      const previousItem = oldById.get(item.id);
      return previousItem
        ? [
            {
              item,
              previousStatus: previousItem.status,
              previousOwner: previousItem.owner,
              previousReason: previousItem.decisionReason,
            },
          ]
        : [];
    }),
  };
}
