import { PDFArray, PDFDict, PDFDocument, PDFName, PDFStream, type PDFObject } from "pdf-lib";
import {
  asDict,
  asName,
  asText,
  boxFrom,
  dictAt,
  elements,
  entry,
  nameAt,
  numberAt,
  textAt,
} from "./objects.js";
import { type Bounds } from "./geometry.js";
interface Appearance {
  state: string | null;
  states: string[];
  hasNormal: boolean;
  stateExists: boolean | null;
  validStreams: boolean;
}
export interface WidgetInventory {
  page: number | null;
  box: Bounds | null;
  name: string | null;
  flags: number;
  printable: boolean;
  visible: boolean;
  selected: boolean | null;
  appearance: Appearance;
}
export interface FieldInventory {
  name: string;
  partial: string | null;
  type: string;
  flags: number;
  readOnly: boolean;
  required: boolean;
  exportable: boolean;
  value: string[];
  defaultValue: string[];
  widgets: WidgetInventory[];
  options: { value: string; display: string }[];
  buttonKind: string | null;
  choiceKind: string | null;
  maxLength: number | null;
  multiline: boolean;
  password: boolean;
}
interface Inherited {
  type: string | null;
  flags: number;
  value: PDFObject | undefined;
  defaultValue: PDFObject | undefined;
  maxLength: number | null;
  options: PDFObject | undefined;
}
function strings(value: PDFObject | undefined): string[] {
  return (value instanceof PDFArray ? elements(value) : [value]).flatMap((x) => {
    const val = asText(x) ?? asName(x);
    return val === undefined ? [] : [val];
  });
}
function optionList(value: PDFObject | undefined) {
  return elements(value).flatMap((x) => {
    if (x instanceof PDFArray) {
      const [v, d] = elements(x).map(asText);
      return v === undefined || d === undefined ? [] : [{ value: v, display: d }];
    }
    const text = asText(x);
    return text === undefined ? [] : [{ value: text, display: text }];
  });
}
function appearance(widget: PDFDict): Appearance {
  const normal = entry(dictAt(widget, "AP"), "N"),
    state = nameAt(widget, "AS") ?? null;
  if (normal instanceof PDFStream)
    return { state, states: [], hasNormal: true, stateExists: null, validStreams: true };
  if (!(normal instanceof PDFDict))
    return { state, states: [], hasNormal: false, stateExists: null, validStreams: false };
  const states = normal
    .keys()
    .map((n) => n.decodeText())
    .sort();
  return {
    state,
    states,
    hasNormal: states.length > 0,
    stateExists: state === null ? false : states.includes(state),
    validStreams: normal.keys().every((key) => normal.lookup(key) instanceof PDFStream),
  };
}
export async function inspectFields(bytes: Uint8Array) {
  const doc = await PDFDocument.load(bytes, { updateMetadata: false }),
    acro = dictAt(doc.catalog, "AcroForm");
  const issueList: { path: string; reason: string }[] = [],
    rows: FieldInventory[] = [];
  const pageOf = new Map<PDFDict, number>(),
    pageNumbers = new Map<PDFDict, number>(),
    allWidgets = new Set<PDFDict>();
  doc.getPages().forEach((pg, i) => {
    pageNumbers.set(pg.node, i + 1);
    for (const a of elements(entry(pg.node, "Annots"))) {
      const dict = asDict(a);
      if (dict && nameAt(dict, "Subtype") === "Widget") {
        if (pageOf.has(dict))
          issueList.push({
            path: "page/" + (i + 1),
            reason: "Widget appears in multiple annotation arrays",
          });
        pageOf.set(dict, i + 1);
        allWidgets.add(dict);
      }
    }
  });
  const visitedFields = new Set<PDFDict>(),
    attachedWidgets = new Set<PDFDict>(),
    names = new Set<string>();
  function widget(item: PDFDict, field: FieldInventory): WidgetInventory {
    const declared = dictAt(item, "P"),
      listed = pageOf.get(item) ?? null,
      declaredPage = declared ? (pageNumbers.get(declared) ?? null) : null;
    if (declared && listed !== declaredPage)
      issueList.push({
        path: field.name,
        reason: "Widget page pointer disagrees with annotation index",
      });
    if (!listed)
      issueList.push({
        path: field.name,
        reason: "Field widget is absent from all page annotation arrays",
      });
    if (attachedWidgets.has(item))
      issueList.push({ path: field.name, reason: "Widget occurs in multiple field branches" });
    attachedWidgets.add(item);
    const page = listed ?? declaredPage;
    const rect = boxFrom(
      entry(item, "Rect"),
      page ? (numberAt(doc.getPage(page - 1).node, "UserUnit") ?? 1) : 1
    );
    const flags = numberAt(item, "F") ?? 0,
      ap = appearance(item),
      printable = !!(flags & 4) && !(flags & 3);
    if (printable && (!ap.hasNormal || !ap.validStreams || ap.stateExists === false))
      issueList.push({
        path: field.name,
        reason: "Printable widget lacks a usable normal appearance",
      });
    return {
      page,
      box: rect,
      name: textAt(item, "NM") ?? null,
      flags,
      printable,
      visible: !(flags & ((1 << 0) | (1 << 1) | (1 << 5))),
      selected: field.type === "Btn" && ap.state !== null ? ap.state !== "Off" : null,
      appearance: ap,
    };
  }
  function walk(dict: PDFDict, prefix: string, parent: Inherited, depth: number) {
    if (depth > 64 || visitedFields.has(dict) || visitedFields.size > 100000) {
      issueList.push({ path: prefix, reason: "Repeated or over-deep field branch" });
      return;
    }
    visitedFields.add(dict);
    const partial = textAt(dict, "T") ?? null,
      full = partial === null ? prefix : prefix ? prefix + "." + partial : partial;
    const local: Inherited = {
      type: nameAt(dict, "FT") ?? parent.type,
      flags: numberAt(dict, "Ff") ?? parent.flags,
      value: entry(dict, "V") ?? parent.value,
      defaultValue: entry(dict, "DV") ?? parent.defaultValue,
      maxLength: numberAt(dict, "MaxLen") ?? parent.maxLength,
      options: entry(dict, "Opt") ?? parent.options,
    };
    const children = elements(entry(dict, "Kids")).flatMap((x) =>
      x instanceof PDFDict ? [x] : []
    );
    const descendants = children.filter(
      (k) => nameAt(k, "Subtype") !== "Widget" || k.has(PDFName.of("T")) || k.has(PDFName.of("FT"))
    );
    const widgets = children.filter((k) => !descendants.includes(k));
    if (nameAt(dict, "Subtype") === "Widget") widgets.push(dict);
    if (descendants.length) {
      if (widgets.length)
        issueList.push({
          path: full,
          reason: "Field node mixes field children and widget children",
        });
      for (const child of descendants) walk(child, full, local, depth + 1);
    }
    if (descendants.length && !widgets.length) return;
    if (names.has(full))
      issueList.push({ path: full, reason: "Duplicate qualified terminal field name" });
    names.add(full);
    if (!local.type) issueList.push({ path: full, reason: "Missing inherited field type" });
    const flags = local.flags,
      type = local.type ?? "Unknown";
    const row: FieldInventory = {
      name: full,
      partial,
      type,
      flags,
      readOnly: !!(flags & 1),
      required: !!(flags & 2),
      exportable: !(flags & 4),
      value: strings(local.value),
      defaultValue: strings(local.defaultValue),
      options: optionList(local.options),
      widgets: [],
      buttonKind:
        type === "Btn"
          ? flags & (1 << 16)
            ? "push"
            : flags & (1 << 15)
              ? "radio"
              : "check"
          : null,
      choiceKind: type === "Ch" ? (flags & (1 << 17) ? "combo" : "list") : null,
      maxLength: local.maxLength,
      multiline: type === "Tx" && !!(flags & (1 << 12)),
      password: type === "Tx" && !!(flags & (1 << 13)),
    };
    if (row.password) {
      row.value = [];
      row.defaultValue = [];
    }
    row.widgets = widgets.map((w) => widget(w, row));
    if (
      row.buttonKind === "radio" &&
      row.widgets.filter((w) => w.selected).length > 1 &&
      !(flags & (1 << 25))
    )
      issueList.push({ path: full, reason: "Multiple selected radio widgets" });
    if (
      row.type === "Ch" &&
      !(flags & (1 << 18)) &&
      row.value.some((v) => !row.options.some((o) => o.value === v))
    )
      issueList.push({ path: full, reason: "Choice field value is outside option list" });
    if (
      row.required &&
      !row.password &&
      type !== "Sig" &&
      (!row.value.length || row.value.every((v) => v === "" || (type === "Btn" && v === "Off")))
    )
      issueList.push({ path: full, reason: "Required field has no value" });
    rows.push(row);
  }
  const root: Inherited = {
    type: null,
    flags: 0,
    value: undefined,
    defaultValue: undefined,
    maxLength: null,
    options: undefined,
  };
  for (const field of elements(entry(acro, "Fields")))
    if (field instanceof PDFDict) walk(field, "", root, 0);
  const unattached = [...allWidgets]
    .filter((w) => !attachedWidgets.has(w))
    .map((w) => ({ page: pageOf.get(w)!, name: textAt(w, "NM") ?? null }));
  return {
    hasAcroForm: !!acro,
    hasXfa: !!entry(acro, "XFA"),
    needAppearances: entry(acro, "NeedAppearances")?.toString() === "true",
    fields: rows,
    orphanWidgets: unattached,
    issues: issueList,
  };
}
