import { z } from "zod";
import { stockroomId } from "../inventory/schema.js";
const money = z.number().int().min(0).max(10_000_000_000);
const count = z.number().int().min(0).max(10_000_000);
const positive = count.min(1);
const loss = z.number().int().min(0).max(9999);
const machine = z.strictObject({
  id: stockroomId,
  hour: money,
  operatorHour: money.default(0),
  operators: count.max(100).default(1),
  minimumMinutes: count.default(0),
  roundMinutes: positive.default(1),
});
const pass = z.strictObject({
  machine: stockroomId,
  ratePerHour: positive,
  setupMinutes: count,
  setupSheets: count,
  spoilageBps: loss,
  clickPerThousand: money.default(0),
  plates: count.max(64).default(0),
  plateEach: money.default(0),
});
const stock = z.strictObject({
  id: stockroomId,
  sheetsPerPack: positive,
  packCost: money,
  charge: z.enum(["consumed", "whole-packs"]).default("consumed"),
  front: pass,
  back: pass,
});
const finish = z.strictObject({
  id: stockroomId,
  machine: stockroomId,
  ratePerHour: positive,
  setupMinutes: count,
  setupUnits: count,
  spoilageBps: loss,
  unitsPerBook: positive.default(1),
  costPerThousand: money.default(0),
});
const service = z.strictObject({
  id: stockroomId,
  basis: z.enum(["job", "copy", "signature", "form", "finished-batch"]),
  batchSize: positive.default(1),
  unitNet: money,
  minimum: money.default(0),
});
export const cardSchema = z
  .strictObject({
    id: stockroomId,
    currency: z.string().regex(/^[A-Z]{3}$/),
    machines: z.array(machine).min(1).max(256),
    stocks: z.array(stock).min(1).max(256),
    finishing: z.array(finish).max(128).default([]),
    services: z.array(service).max(128).default([]),
    overheadBps: z.number().int().min(0).max(100000).default(0),
    overheadOn: z
      .array(z.enum(["material", "machine", "labor", "consumable", "external"]))
      .default(["machine", "labor"]),
    pricing: z.strictObject({
      targetMarginBps: loss,
      commissionBps: loss.default(0),
      discountBps: loss.default(0),
      minimumNet: money.default(0),
      roundListTo: positive.default(1),
    }),
  })
  .superRefine((c, ctx) => {
    const seen = (items: { id: string }[], name: string) => {
      if (new Set(items.map((i) => i.id)).size !== items.length)
        ctx.addIssue({ code: "custom", message: "Duplicate " + name });
    };
    seen(c.machines, "machine");
    seen(c.stocks, "stock");
    seen(c.finishing, "finishing stage");
    seen(c.services, "external service");
    if (c.pricing.targetMarginBps + c.pricing.commissionBps >= 10000)
      ctx.addIssue({ code: "custom", message: "Margin and sales commission exhaust net revenue" });
    if (new Set(c.overheadOn).size !== c.overheadOn.length)
      ctx.addIssue({ code: "custom", message: "Repeated overhead base" });
    const machines = new Set(c.machines.map((m) => m.id));
    for (const step of [...c.stocks.flatMap((s) => [s.front, s.back]), ...c.finishing])
      if (!machines.has(step.machine))
        ctx.addIssue({ code: "custom", message: "Unknown cost machine " + step.machine });
  });
export type RateCard = z.output<typeof cardSchema>;
export type Pass = RateCard["stocks"][number]["front"];
export type MachineRate = RateCard["machines"][number];
export type Category = "material" | "machine" | "labor" | "consumable" | "external" | "overhead";
export interface CostLine {
  category: Category;
  stage: string;
  resource: string;
  basis: string;
  units: number;
  amount: number;
}
export interface MachineTime {
  stage: string;
  machine: string;
  setupMinutes: number;
  runMinutes: number;
  billedMinutes: number;
}
export interface PressConsumption {
  form: string;
  stock: string;
  required: number;
  paper: number;
  frontImpressions: number;
  frontWaste: number;
  backImpressions: number;
  backWaste: number;
}
