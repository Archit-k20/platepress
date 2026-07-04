import { PDFArray, PDFDict, PDFDocument, PDFStream, type PDFObject } from "pdf-lib";
import { z } from "zod";
import { ContentReader, nameOperand } from "./content.js";
import {
  asDict,
  asName,
  dictAt,
  elements,
  entry,
  nameAt,
  numberAt,
  resource,
  streamBytes,
  textAt,
} from "./objects.js";

export type LayerState = "on" | "off" | "unknown";
const settings = z.strictObject({
  configuration: z.string().min(1).optional(),
  event: z.enum(["View", "Print", "Export"]).default("Print"),
  overrides: z
    .array(z.strictObject({ group: z.number().int().min(1), state: z.enum(["on", "off"]) }))
    .default([]),
  initial: z
    .array(z.strictObject({ group: z.number().int().min(1), state: z.enum(["on", "off"]) }))
    .default([]),
  pages: z.array(z.number().int().positive()).min(1).optional(),
});
export type LayerOptions = z.input<typeof settings>;
interface Member {
  id: number;
  name: string;
  intent: string[];
  view: string | null;
  print: string | null;
  export: string | null;
  printSubtype: string | null;
}
const asState = (value: string | undefined): LayerState =>
  value === "ON" ? "on" : value === "OFF" ? "off" : "unknown";
const all = (states: LayerState[]): LayerState =>
  states.includes("off") ? "off" : states.includes("unknown") ? "unknown" : "on";
const any = (states: LayerState[]): LayerState =>
  states.includes("on") ? "on" : states.includes("unknown") ? "unknown" : "off";
const negative = (value: LayerState): LayerState =>
  value === "on" ? "off" : value === "off" ? "on" : "unknown";
const singleton = (value: PDFObject | undefined) =>
  value instanceof PDFArray ? elements(value) : value ? [value] : [];
function catalogLayers(pdf: PDFDocument) {
  const root = dictAt(pdf.catalog, "OCProperties");
  const records: Member[] = [],
    registry = new WeakMap<PDFDict, number>(),
    objects: PDFDict[] = [];
  for (const value of elements(entry(root, "OCGs"))) {
    if (!(value instanceof PDFDict) || registry.has(value)) continue;
    const id = records.length + 1,
      usage = dictAt(value, "Usage");
    const intent = singleton(entry(value, "Intent")).map((v) => asName(v) ?? "Unknown");
    records.push({
      id,
      name: textAt(value, "Name") ?? "",
      intent: intent.length ? intent : ["View"],
      view: nameAt(dictAt(usage, "View"), "ViewState") ?? null,
      print: nameAt(dictAt(usage, "Print"), "PrintState") ?? null,
      export: nameAt(dictAt(usage, "Export"), "ExportState") ?? null,
      printSubtype: nameAt(dictAt(usage, "Print"), "Subtype") ?? null,
    });
    objects.push(value);
    registry.set(value, id);
  }
  const def = dictAt(root, "D");
  const configs = [
    ...(def ? [def] : []),
    ...elements(entry(root, "Configs")).flatMap((v) => (v instanceof PDFDict ? [v] : [])),
  ];
  return { root, records, objects, registry, defaultConfig: def, configs };
}
function indirections(value: PDFObject | undefined, registry: WeakMap<PDFDict, number>) {
  return singleton(value).flatMap((v) =>
    v instanceof PDFDict && registry.has(v) ? [registry.get(v)!] : []
  );
}
function resolveStates(model: ReturnType<typeof catalogLayers>, options: z.infer<typeof settings>) {
  const warnings: string[] = [];
  const matches = options.configuration
    ? model.configs.filter((x) => textAt(x, "Name") === options.configuration)
    : [];
  if (options.configuration && matches.length !== 1)
    throw new Error("Layer configuration name is missing or ambiguous");
  const config = options.configuration ? matches[0] : model.defaultConfig;
  const base = nameAt(config, "BaseState") ?? "ON";
  const byId = new Map<number, LayerState>(model.records.map((r) => [r.id, asState(base)]));
  for (const s of options.initial) {
    if (!byId.has(s.group)) throw new Error("Unknown initial layer group " + s.group);
    if (base === "Unchanged") byId.set(s.group, s.state);
  }
  const timeline: { group: number; state: LayerState; source: string }[] = [];
  function change(id: number, state: LayerState, source: string) {
    byId.set(id, state);
    timeline.push({ group: id, state, source });
  }
  for (const key of ["ON", "OFF"])
    for (const id of indirections(entry(config, key), model.registry))
      change(id, asState(key), "configuration " + key);
  for (const usage of elements(entry(config, "AS"))) {
    const item = asDict(usage);
    if (nameAt(item, "Event") !== options.event) continue;
    const members = entry(item, "OCGs")
      ? indirections(entry(item, "OCGs"), model.registry)
      : model.records.map((r) => r.id);
    const categories = elements(entry(item, "Category")).map((v) => asName(v) ?? "Unknown");
    for (const id of members) {
      const declaration = dictAt(model.objects[id - 1], "Usage"),
        results: LayerState[] = [];
      for (const category of categories) {
        const detail = dictAt(declaration, category);
        if (!detail) continue;
        if (category === "Print" || category === "View" || category === "Export") {
          const value = nameAt(detail, category + "State");
          // View and print usage default to ON when the corresponding
          // subdictionary exists but omits its explicit state.
          results.push(asState(value ?? "ON"));
        } else {
          results.push("unknown");
          const note = "Usage category " + category + " needs device or viewer context";
          if (!warnings.includes(note)) warnings.push(note);
        }
      }
      if (results.length) change(id, all(results), "usage " + options.event);
    }
  }
  const locked = new Set(
    indirections(entry(config, "Locked") ?? entry(model.defaultConfig, "Locked"), model.registry)
  );
  const radios = elements(entry(config, "RBGroups") ?? entry(model.defaultConfig, "RBGroups")).map(
    (v) => indirections(v, model.registry)
  );
  for (const op of options.overrides) {
    if (!byId.has(op.group)) throw new Error("Unknown override layer group " + op.group);
    if (locked.has(op.group) && byId.get(op.group) !== op.state)
      throw new Error("Layer is locked: " + op.group);
    if (op.state === "on") {
      for (const group of radios.filter((g) => g.includes(op.group)))
        for (const other of group) {
          if (other === op.group || byId.get(other) === "off") continue;
          if (locked.has(other))
            throw new Error("Radio-group override conflicts with locked layer " + other);
          change(other, "off", "radio exclusion");
        }
    }
    change(op.group, op.state, "operator override");
  }
  return {
    configuration: textAt(config, "Name") ?? null,
    base,
    byId,
    locked,
    radios,
    timeline,
    warnings,
  };
}
function memberVisibility(
  obj: PDFObject | undefined,
  registry: WeakMap<PDFDict, number>,
  states: Map<number, LayerState>
) {
  const seen = new Set<PDFObject>();
  function visit(value: PDFObject | undefined, depth: number): LayerState {
    if (!value || depth > 32 || seen.has(value)) return "unknown";
    if (value instanceof PDFArray) {
      seen.add(value);
      const [op, ...children] = elements(value),
        name = asName(op);
      let result: LayerState = "unknown";
      if (children.length && ["And", "Or", "Not"].includes(name ?? "")) {
        const s = children.map((v) => visit(v, depth + 1));
        if (name === "Not") result = s.length === 1 ? negative(s[0]) : "unknown";
        else result = name === "And" ? all(s) : any(s);
      }
      seen.delete(value);
      return result;
    }
    if (!(value instanceof PDFDict)) return "unknown";
    const id = registry.get(value);
    if (id) return states.get(id) ?? "unknown";
    if (nameAt(value, "Type") !== "OCMD") return "unknown";
    seen.add(value);
    const expr = entry(value, "VE");
    let result: LayerState = "unknown";
    if (expr) result = visit(expr, depth + 1);
