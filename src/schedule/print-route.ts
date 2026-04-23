import { z } from "zod";
import type { Plan } from "../types.js";
import { selectSheets } from "../reprint.js";
import { identifier, operationSchema, type Operation } from "./model.js";
import { minuteStamp } from "./time.js";

const step = z
  .array(
    z.strictObject({
      machine: identifier,
      batchUnits: z.number().int().min(1).max(5_000_000),
      batchMinutes: z.number().int().min(1).max(5_000_000),
      setupMinutes: z.number().int().min(0).max(5_000_000).default(0),
    })
  )
  .min(1);
const profile = z.strictObject({
  order: identifier,
  copies: z.number().int().min(1).max(1_000_000),
  due: minuteStamp.optional(),
  ready: minuteStamp.optional(),
  priority: z.number().int().min(-1000).max(1000).default(0),
  drying: z.number().int().min(0).max(100_000).default(0),
  front: step,
  back: step,
  fold: step,
  bind: step,
  selection: z.unknown().optional(),
  existingForms: z.array(identifier).default([]),
});
export function printOperations(plan: Plan, input: unknown): Operation[] {
  const p = profile.parse(input);
  const forms = p.selection === undefined ? plan.sheets : selectSheets(plan, p.selection);
  const selected = new Set(forms.map((s) => s.id));
  const existing = new Set(p.existingForms);
  if (
    existing.size !== p.existingForms.length ||
    p.existingForms.some((id) => selected.has(id) || !plan.sheets.some((s) => s.id === id))
  ) {
    throw new Error("Existing forms must be unique unselected sheet IDs");
  }
  const steps: Operation[] = [];
  const id = (stage: string, sheet?: string) =>
    [p.order, stage, ...(sheet ? [sheet] : [])].join("/");
  function add(
    stage: "front" | "back" | "fold" | "bind",
    sheet: string | undefined,
    family: string,
    deps: { operation: string; lagMinutes: number }[]
  ) {
    steps.push(
      operationSchema.parse({
        id: id(stage, sheet),
        order: p.order,
        family,
        units: p.copies,
        priority: p.priority,
        due: p.due,
        ready: p.ready,
        split: "batches",
        predecessors: deps,
        routes: p[stage],
      })
    );
  }
  const folding: { operation: string; lagMinutes: number }[] = [];
  for (const form of forms) {
    add("front", form.id, form.stock, []);
    add("back", form.id, form.stock, [{ operation: id("front", form.id), lagMinutes: p.drying }]);
    add("fold", form.id, form.stock, [{ operation: id("back", form.id), lagMinutes: p.drying }]);
    folding.push({ operation: id("fold", form.id), lagMinutes: 0 });
  }
  if (selected.size + existing.size === plan.sheets.length)
    add("bind", undefined, p.order, folding);
  return steps;
}
