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
    else {
      const policy = nameAt(value, "P") ?? "AnyOn";
      const m = singleton(entry(value, "OCGs")).map((group) => visit(group, depth + 1));
      if (!m.length) result = "on";
      else if (policy === "AnyOn") result = any(m);
      else if (policy === "AllOn") result = all(m);
      else if (policy === "AnyOff") result = any(m.map(negative));
      else if (policy === "AllOff") result = all(m.map(negative));
    }
    seen.delete(value);
    return result;
  }
  return visit(obj, 0);
}
const painting = new Set([
  "S",
  "s",
  "f",
  "F",
  "f*",
  "B",
  "B*",
  "b",
  "b*",
  "Tj",
  "TJ",
  "'",
  '"',
  "sh",
  "BI",
]);
export async function inspectLayers(bytes: Uint8Array, input: unknown = {}) {
  if (bytes.length > 256 * 1024 * 1024) throw new Error("Layer inspection byte limit exceeded");
  const options = settings.parse(input),
    doc = await PDFDocument.load(bytes, { updateMetadata: false });
  const model = catalogLayers(doc),
    scenario = resolveStates(model, options);
  const selected = new Set(options.pages ?? doc.getPages().map((_, i) => i + 1));
  if ([...selected].some((n) => n > doc.getPageCount()))
    throw new Error("Selected layer page exceeds document size");
  const issues: { page: number; path: string; reason: string }[] = [];
  const pages: {
    page: number;
    paint: { on: number; off: number; unknown: number };
    annotations: { index: number; subtype: string; state: LayerState }[];
    uses: { path: string; offset: number; resource: string; state: LayerState; kind: string }[];
  }[] = [];
  const visibility = (v: PDFObject | undefined) =>
    memberVisibility(v, model.registry, scenario.byId);
  for (const number of selected) {
    const pg = doc.getPage(number - 1),
      paint = { on: 0, off: 0, unknown: 0 },
      uses: (typeof pages)[number]["uses"] = [];
    const active = new Set<PDFStream>();
    let operators = 0,
      totalBytes = 0;
    const cache = new WeakMap<PDFStream, Uint8Array>();
    function decoded(s: PDFStream) {
      const old = cache.get(s);
      if (old) return old;
      const d = streamBytes(s, 32 * 1024 * 1024 - totalBytes);
      totalBytes += d.length;
      cache.set(s, d);
      return d;
    }
    function walk(
      content: Uint8Array,
      resources: PDFDict | undefined,
      initial: LayerState,
      path: string,
      depth: number
    ) {
      const stack: LayerState[] = [initial];
      if (depth > 32) throw new Error("Layer form depth limit reached");
      for (const op of new ContentReader(content).operations()) {
        if (++operators > 250000) throw new Error("Layer operator budget exceeded");
        const state = stack[stack.length - 1],
          key = nameOperand(op.args[0]);
        if (op.name === "BMC" || op.name === "BDC") {
          let local: LayerState = state;
          if (key === "OC") {
            const property = nameOperand(op.args[1]);
            local = all([
              state,
              visibility(property ? resource(resources, "Properties", property) : undefined),
            ]);
            uses.push({
              path,
              offset: op.offset,
              resource: property ?? "(inline property)",
              state: local,
              kind: "marked-content",
            });
          }
          stack.push(local);
        } else if (op.name === "EMC") {
          if (stack.length === 1) throw new Error("Unmatched layer marked-content end");
          stack.pop();
        } else if (op.name === "Do") {
          const obj = key ? resource(resources, "XObject", key) : undefined;
          if (!(obj instanceof PDFStream)) {
            issues.push({ page: number, path, reason: "Missing XObject " + key });
            continue;
          }
          const condition = entry(obj.dict, "OC"),
            effective = condition ? all([state, visibility(condition)]) : state;
          const name = path + "/" + encodeURIComponent(key!);
          if (condition)
            uses.push({
              path: name,
              offset: op.offset,
              resource: key!,
              state: effective,
              kind: "xobject",
            });
          if (nameAt(obj.dict, "Subtype") === "Form") {
            if (active.has(obj)) {
              issues.push({ page: number, path: name, reason: "Recursive form" });
              continue;
            }
            active.add(obj);
            try {
              walk(
                decoded(obj),
                dictAt(obj.dict, "Resources") ?? resources,
                effective,
                name,
                depth + 1
              );
            } finally {
              active.delete(obj);
            }
          } else paint[effective]++;
        } else if (painting.has(op.name)) paint[state]++;
      }
      if (stack.length !== 1) throw new Error("Unclosed layer marked-content scope");
    }
    try {
      const streams = singleton(entry(pg.node, "Contents")).map((s) => {
        if (!(s instanceof PDFStream)) throw new Error("Invalid page content object");
        return decoded(s);
      });
      walk(
        Buffer.concat(streams.flatMap((s) => [s, Buffer.from("\n")])),
        pg.node.Resources(),
        "on",
        "page",
        0
      );
    } catch (e) {
      issues.push({
        page: number,
        path: "page",
        reason: e instanceof Error ? e.message : String(e),
      });
    }
    const annotations = elements(entry(pg.node, "Annots")).map((a, i) => {
      const annot = asDict(a),
        oc = entry(annot, "OC"),
        flags = numberAt(annot, "F") ?? 0;
      const show =
        !(flags & 3) &&
        (options.event === "Print"
          ? !!(flags & 4)
          : options.event === "View"
            ? !(flags & 32)
            : true);
      const state: LayerState = !show ? "off" : oc ? visibility(oc) : "on";
      return { index: i + 1, subtype: nameAt(annot, "Subtype") ?? "Unknown", state };
    });
    pages.push({ page: number, paint, uses, annotations });
  }
  return {
    event: options.event,
    configuration: scenario.configuration,
    baseState: scenario.base,
    configurations: model.configs.map((c) => textAt(c, "Name") ?? null),
    groups: model.records.map((r) => ({
      ...r,
      state: scenario.byId.get(r.id)!,
      locked: scenario.locked.has(r.id),
    })),
    radioGroups: scenario.radios,
    stateChanges: scenario.timeline,
    warnings: scenario.warnings,
    pages,
    issues,
  };
}
