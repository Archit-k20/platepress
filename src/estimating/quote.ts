import { createHash } from "node:crypto";
import { z } from "zod";
import { instant, stockroomId } from "../inventory/schema.js";
import type { Plan } from "../types.js";
import { quantityBreaks } from "./calculate.js";
import { cardSchema } from "./model.js";
import { ratio, sum } from "./math.js";

const terms = z.strictObject({
  id: stockroomId,
  customer: stockroomId,
  issued: instant,
  expires: instant,
  revision: z.number().int().min(1).max(10_000),
  previous: z
    .string()
    .regex(/^[a-f0-9]{64}$/)
    .nullable()
    .default(null),
  depositBps: z.number().int().min(0).max(10000).default(0),
  description: z.string().min(1).max(1000),
  quantities: z.array(z.number().int().min(1).max(1_000_000)).min(1).max(256),
});
const amount = z.number().int().nonnegative();
const option = z.strictObject({
  copies: z.number().int().positive(),
  net: amount,
  deposit: amount,
  balance: amount,
});
const documentSchema = z.strictObject({
  version: z.literal(1),
  id: stockroomId,
  customer: stockroomId,
  job: stockroomId,
  fingerprint: z.string().regex(/^[a-f0-9]{64}$/),
  description: z.string(),
  card: stockroomId,
  currency: z.string().regex(/^[A-Z]{3}$/),
  issued: instant,
  expires: instant,
  revision: z.number().int().min(1),
  previous: z
    .string()
    .regex(/^[a-f0-9]{64}$/)
    .nullable(),
  options: z.array(option).min(1).max(256),
});
const digest = (value: unknown) => createHash("sha256").update(JSON.stringify(value)).digest("hex");
export interface QuoteDocument extends z.output<typeof documentSchema> {
  digest: string;
}
function normalize(input: unknown): QuoteDocument {
  const { digest: claimed, ...shape } = documentSchema.extend({ digest: z.string() }).parse(input);
  if (
    shape.issued >= shape.expires ||
    new Set(shape.options.map((o) => o.copies)).size !== shape.options.length ||
    shape.options.some((o) => o.net !== sum([o.balance, o.deposit]))
  )
    throw new Error("Invalid quote terms");
  if (digest(shape) !== claimed) throw new Error("Quote digest differs from recorded terms");
  return { ...shape, digest: claimed };
}
export function prepareQuote(plan: Plan, cardInput: unknown, termsInput: unknown): QuoteDocument {
  const t = terms.parse(termsInput),
    card = cardSchema.parse(cardInput);
  if (t.expires <= t.issued) throw new Error("Quote expires before or at issue");
  if ((t.revision === 1) !== (t.previous === null))
    throw new Error("Revised quotes require the previous digest");
  const options = quantityBreaks(plan, card, t.quantities).map((q) => {
    const deposit = ratio(q.net, t.depositBps, 10000);
    return { copies: q.copies, net: q.net, deposit, balance: q.net - deposit };
  });
  const payload = documentSchema.parse({
    version: 1,
    id: t.id,
    customer: t.customer,
    job: plan.jobId,
    fingerprint: plan.fingerprint,
    description: t.description,
    card: card.id,
    currency: card.currency,
    issued: t.issued,
    expires: t.expires,
    revision: t.revision,
    previous: t.previous,
    options,
  });
  return { ...payload, digest: digest(payload) };
}
const eventHead = { id: stockroomId, at: instant };
const event = z.discriminatedUnion("kind", [
  z.strictObject({ ...eventHead, kind: z.literal("issue"), quote: z.unknown() }),
  z.strictObject({
    ...eventHead,
    kind: z.literal("accept"),
    digest: z.string(),
    copies: z.number().int().positive(),
    customerPO: stockroomId,
  }),
  z.strictObject({
    ...eventHead,
    kind: z.literal("withdraw"),
    digest: z.string(),
    reason: z.string().min(1),
  }),
  z.strictObject({
    ...eventHead,
    kind: z.literal("deposit"),
    reference: stockroomId,
    minor: amount.min(1),
  }),
  z.strictObject({
    ...eventHead,
    kind: z.literal("refund"),
    reference: stockroomId,
    against: stockroomId,
    minor: amount.min(1),
  }),
]);
const quoteJournal = z.strictObject({ events: z.array(event).max(100_000) });
export function quoteDesk(input: unknown, asOf: string) {
  const journal = quoteJournal.parse(input);
  instant.parse(asOf);
  let current: QuoteDocument | null = null,
    withdrawn = false,
    cursor = "";
  let chosen: (z.output<typeof option> & { customerPO: string; at: string }) | null = null;
  const seen = new Map<string, string>(),
    revisions: QuoteDocument[] = [];
  const receipts = new Map<string, { paid: number; refunded: number }>();
  const references = new Set<string>();
  let paid = 0;
  for (const e of journal.events) {
    if (e.at > asOf) continue;
    const value = e.kind === "issue" ? { ...e, quote: normalize(e.quote) } : e;
    const key = JSON.stringify(value);
    if (seen.get(e.id) === key) continue;
    if (seen.has(e.id)) throw new Error("Conflicting quote event " + e.id);
    if (e.at < cursor) throw new Error("Out-of-order quote event " + e.id);
    seen.set(e.id, key);
    cursor = e.at;
    if (e.kind === "issue") {
      const q = normalize(e.quote);
      if (chosen) throw new Error("Accepted quote already binds this order");
      if (!current && (q.revision !== 1 || q.previous !== null))
        throw new Error("First quote revision must be one");
      if (
        current &&
        (q.revision !== current.revision + 1 ||
          q.previous !== current.digest ||
          q.id !== current.id ||
          q.customer !== current.customer ||
          q.currency !== current.currency ||
          q.job !== current.job)
      )
        throw new Error("Quote revision is disconnected from its predecessor");
      if (e.at !== q.issued) throw new Error("Issue time differs from quote");
      current = q;
      revisions.push(q);
      withdrawn = false;
      continue;
    }
    if (!current) throw new Error("No quote has been issued");
    if (e.kind === "withdraw" || e.kind === "accept") {
      if (e.digest !== current.digest) throw new Error("Quote action names superseded terms");
      if (chosen || withdrawn) throw new Error("Quote no longer open");
      if (e.kind === "withdraw") {
        withdrawn = true;
        continue;
      }
      if (e.at >= current.expires) throw new Error("Quote expired before acceptance");
      const selected = current.options.find((o) => o.copies === e.copies);
      if (!selected) throw new Error("Requested quantity was not quoted");
      chosen = { ...selected, customerPO: e.customerPO, at: e.at };
      continue;
    }
    if (!chosen) throw new Error("Payment requires an accepted quote");
    if (references.has(e.reference))
      throw new Error("Payment reference already used " + e.reference);
    references.add(e.reference);
    if (e.kind === "deposit") {
      if (e.minor > chosen.net - paid) throw new Error("Payment exceeds unpaid quote balance");
      receipts.set(e.reference, { paid: e.minor, refunded: 0 });
      paid += e.minor;
    } else {
      const p = receipts.get(e.against);
      if (!p || e.minor > p.paid - p.refunded) throw new Error("Refund exceeds referenced receipt");
      p.refunded += e.minor;
      paid -= e.minor;
    }
  }
  const status = !current
    ? "draft"
    : chosen
      ? "accepted"
      : withdrawn
        ? "withdrawn"
        : asOf >= current.expires
          ? "expired"
          : "offered";
  return {
    asOf,
    status,
    current,
    revisionCount: revisions.length,
    history: revisions.map((r) => ({ revision: r.revision, digest: r.digest, issued: r.issued })),
    accepted: chosen,
    paid,
    depositDue: chosen ? Math.max(0, chosen.deposit - paid) : 0,
    balanceDue: chosen ? chosen.net - paid : 0,
    releaseReady: !!chosen && paid >= chosen.deposit,
  };
}
