import { z } from "zod";

export const stockroomId = z.string().min(1).max(128);
const units = z.number().int().min(1).max(100_000_000);
const count = z.number().int().min(0).max(100_000_000);
export const instant = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/)
  .refine(
    (value) =>
      Number.isFinite(Date.parse(value)) &&
      new Date(value).toISOString().replace(".000Z", "Z") === value,
    "Expected UTC time to the second"
  );
const status = z.enum(["released", "quarantine", "blocked"]);
export const receipt = z.strictObject({
  kind: z.literal("receive"),
  lot: stockroomId,
  stock: stockroomId,
  bin: stockroomId,
  quantity: units,
  status: status.default("released"),
  expires: instant.optional(),
  supplier: z.string().max(256).default(""),
});
const address = { lot: stockroomId, bin: stockroomId };
export const operation = z.discriminatedUnion("kind", [
  receipt,
  z.strictObject({ kind: z.literal("grade"), lot: stockroomId, status, reason: z.string().min(1) }),
  z.strictObject({ kind: z.literal("move"), ...address, to: stockroomId, quantity: units }),
  z.strictObject({
    kind: z.literal("reserve"),
    ...address,
    order: stockroomId,
    quantity: units,
    until: instant.optional(),
  }),
  z.strictObject({ kind: z.literal("release"), ...address, order: stockroomId, quantity: units }),
  z.strictObject({
    kind: z.literal("issue"),
    ...address,
    order: stockroomId,
    issue: stockroomId,
    quantity: units,
  }),
  z.strictObject({
    kind: z.literal("return"),
    issue: stockroomId,
    lot: stockroomId,
    bin: stockroomId,
    quantity: units,
  }),
  z.strictObject({
    kind: z.literal("count"),
    ...address,
    observed: count,
    reason: z.string().min(1),
  }),
  z.strictObject({
    kind: z.literal("scrap"),
    ...address,
    quantity: units,
    reason: z.string().min(1),
  }),
]);
export const transaction = z.strictObject({
  id: stockroomId,
  at: instant,
  operations: z.array(operation).min(1).max(20_000),
});
export const ledger = z.strictObject({
  version: z.literal(1),
  transactions: z.array(transaction).max(100_000),
});
export type StockTransaction = z.infer<typeof transaction>;
export type StockOperation = z.infer<typeof operation>;
export type StockLedger = z.infer<typeof ledger>;
export type LotStatus = z.infer<typeof status>;
export interface Lot {
  id: string;
  stock: string;
  received: string;
  expires: string | null;
  supplier: string;
  status: LotStatus;
  origin: string | null;
}
export interface StockBalance {
  lot: string;
  bin: string;
  stock: string;
  onHand: number;
  reserved: number;
  free: number;
  usable: number;
}
export interface StockHold {
  lot: string;
  bin: string;
  order: string;
  quantity: number;
  until: string | null;
}
export interface StockIssue {
  id: string;
  lot: string;
  bin: string;
  order: string;
  quantity: number;
  returned: number;
  at: string;
}
export interface StockSnapshot {
  asOf: string | null;
  transactions: number;
  lots: Lot[];
  balances: StockBalance[];
  holds: StockHold[];
  issues: StockIssue[];
  totals: {
    stock: string;
    onHand: number;
    reserved: number;
    usable: number;
    unavailable: number;
  }[];
}
