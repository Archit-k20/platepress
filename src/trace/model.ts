import { z } from "zod";
import { instant, stockroomId } from "../inventory/schema.js";
const count = z.number().int().min(0).max(100_000_000);
const positive = count.min(1);
const head = { id: stockroomId, at: instant };
const picks = z
  .array(z.strictObject({ batch: stockroomId, quantity: positive }))
  .min(1)
  .max(10000);
const yieldFields = { good: count, scrap: count.default(0), bin: stockroomId };
export const traceEvent = z.discriminatedUnion("kind", [
  z.strictObject({
    ...head,
    kind: z.literal("front"),
    sheet: stockroomId,
    issue: stockroomId,
    ...yieldFields,
  }),
  z.strictObject({ ...head, kind: z.literal("back"), sheet: stockroomId, picks, ...yieldFields }),
  z.strictObject({
    ...head,
    kind: z.literal("gather"),
    signature: positive,
    picks,
    ...yieldFields,
  }),
  z.strictObject({ ...head, kind: z.literal("bind"), picks, ...yieldFields }),
  z.strictObject({ ...head, kind: z.literal("transfer"), picks, bin: stockroomId }),
  z.strictObject({ ...head, kind: z.literal("pack"), picks, bin: stockroomId, tag: stockroomId }),
  z.strictObject({ ...head, kind: z.literal("discard"), picks, reason: z.string().min(1) }),
  z.strictObject({
    ...head,
    kind: z.literal("ship"),
    packages: z.array(stockroomId).min(1).max(10000),
    destination: stockroomId,
    delivery: stockroomId,
  }),
  z.strictObject({
    ...head,
    kind: z.literal("inspect"),
    batch: stockroomId,
    decision: z.enum(["release", "hold"]),
    reason: z.string().min(1),
  }),
]);
export const traceJournal = z.strictObject({
  version: z.literal(1),
  fingerprint: z.string(),
  order: stockroomId,
  events: z.array(traceEvent).max(100000),
});
export type ProductionEvent = z.output<typeof traceEvent>;
export type Stage = "front" | "duplex" | "signature" | "book" | "package";
export interface Batch {
  id: string;
  at: string;
  stage: Stage;
  part: string;
  produced: number;
  available: number;
  held: boolean;
  bin: string;
  issue: string | null;
  stockLot: string | null;
  tag: string | null;
  shippedTo: string | null;
  delivery: string | null;
}
export interface Link {
  parent: string;
  child: string;
  quantity: number;
}
export interface Usage {
  id: string;
  at: string;
  kind: ProductionEvent["kind"];
  good: number;
  scrap: number;
  consumed: number;
}
export interface ProductionTrace {
  fingerprint: string;
  order: string;
  asOf: string | null;
  batches: Batch[];
  links: Link[];
  activity: Usage[];
  withdrawals: { event: string; batch: string; quantity: number }[];
  issues: { issue: string; stockLot: string; usable: number; printed: number; unprinted: number }[];
  stockLots: { id: string; origin: string | null }[];
}
