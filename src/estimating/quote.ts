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
