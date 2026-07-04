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
