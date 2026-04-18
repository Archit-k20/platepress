import { PDFArray, PDFDict, PDFDocument, PDFNull, PDFRef, type PDFObject } from "pdf-lib";
import {
  asDict,
  asName,
  asNumber,
  asText,
  boxFrom,
  dictAt,
  elements,
  entry,
  nameAt,
  numberAt,
  textAt,
} from "./objects.js";
import { readLabels } from "./labels.js";
interface NavigationIssue {
  path: string;
  message: string;
}
export interface Destination {
  kind: "local" | "remote" | "external" | "unknown";
  page: number | null;
  label: string | null;
  name: string | null;
  fit: string | null;
  coordinates: (number | null)[];
  target: string | null;
  issue: string | null;
}
interface OutlineItem {
  path: string;
  title: string;
  depth: number;
  open: boolean;
  declaredCount: number | null;
  destination: Destination | null;
}
function keyOf(value: PDFObject | undefined) {
  return asText(value) ?? asName(value) ?? null;
}
function fileOf(value: PDFObject | undefined) {
  return asText(value) ?? textAt(asDict(value), "UF") ?? textAt(asDict(value), "F") ?? null;
}
function pageMap(doc: PDFDocument) {
  const refs = new Map<string, number>(),
    objects = new WeakMap<PDFDict, number>();
  doc.getPages().forEach((page, i) => {
    refs.set(page.ref.toString(), i + 1);
    objects.set(page.node, i + 1);
  });
  return (obj: PDFObject | undefined) =>
    obj instanceof PDFRef
      ? (refs.get(obj.toString()) ?? null)
      : obj instanceof PDFDict
        ? (objects.get(obj) ?? null)
        : null;
}
function readNamedDestinations(doc: PDFDocument, issues: NavigationIssue[]) {
  const names = new Map<string, PDFObject>(),
    sources = new Map<string, string>();
  function add(name: string | null, value: PDFObject | undefined, path: string) {
    if (name === null || !value) {
      issues.push({ path, message: "Invalid named destination entry" });
      return;
    }
    if (names.has(name)) {
      issues.push({ path, message: "Duplicate named destination " + name });
      return;
    }
    names.set(name, value);
    sources.set(name, path);
  }
  const legacy = dictAt(doc.catalog, "Dests");
  for (const [key] of legacy?.entries() ?? [])
    add(key.decodeText(), legacy!.lookup(key), "catalog/Dests");
  const root = dictAt(dictAt(doc.catalog, "Names"), "Dests"),
    seen = new Set<PDFDict>();
  function walk(node: PDFDict, path: string, depth: number) {
    if (seen.has(node) || depth > 48 || seen.size > 200000) {
      issues.push({ path, message: "Repeated or over-deep destination name tree" });
      return;
    }
    seen.add(node);
    const arr = elements(entry(node, "Names"));
    if (arr.length % 2) issues.push({ path, message: "Unpaired destination name" });
    for (let i = 0; i + 1 < arr.length; i += 2) add(keyOf(arr[i]), arr[i + 1], path);
    const kids = elements(entry(node, "Kids"));
    if (kids.length && arr.length)
      issues.push({ path, message: "Name tree contains names and children in the same node" });
    for (const [i, child] of kids.entries()) {
      if (child instanceof PDFDict) walk(child, path + "/" + i, depth + 1);
      else issues.push({ path, message: "Invalid destination name tree child" });
    }
  }
  if (root) walk(root, "catalog/Names/Dests", 0);
  return { names, sources };
}
export async function inspectNavigation(bytes: Uint8Array) {
  const doc = await PDFDocument.load(bytes, { updateMetadata: false }),
    lookupPage = pageMap(doc);
  const pageLabels = readLabels(doc).pages,
    issues: NavigationIssue[] = [];
  const { names, sources } = readNamedDestinations(doc, issues);
  const blank = (kind: Destination["kind"]): Destination => ({
    kind,
    page: null,
    label: null,
    name: null,
    fit: null,
    coordinates: [],
    target: null,
    issue: null,
  });
  const expected: Record<string, number> = {
    XYZ: 3,
    Fit: 0,
    FitH: 1,
    FitV: 1,
    FitR: 4,
    FitB: 0,
    FitBH: 1,
    FitBV: 1,
  };
  function resolve(
    input: PDFObject | undefined,
    remote = false,
    seen = new Set<string>()
  ): Destination {
    const base = blank(remote ? "remote" : "local");
    if (input instanceof PDFDict) input = entry(input, "D");
    const named = keyOf(input);
    if (named !== null) {
      base.name = named;
      if (remote) return base;
      if (seen.has(named) || seen.size >= 64) {
        base.issue = "Cycle in named destinations";
        return base;
      }
      const value = names.get(named);
      if (!value) {
        base.issue = "Unknown named destination";
        return base;
      }
      seen.add(named);
      return { ...resolve(value, false, seen), name: named };
    }
    if (!(input instanceof PDFArray)) {
      base.issue = "Destination requires an explicit array or name";
      return base;
    }
    const obj = input.get(0);
    if (remote) {
      const n = asNumber(obj);
      if (n === undefined || !Number.isInteger(n) || n < 0)
        base.issue = "Remote destination requires a nonnegative page index";
      else base.page = n + 1;
    } else {
      base.page = lookupPage(obj);
      if (base.page === null) base.issue = "Destination does not reference a page in this document";
      else base.label = pageLabels[base.page - 1].label;
    }
    base.fit = asName(input.lookup(1)) ?? null;
    if (!base.fit || !Object.hasOwn(expected, base.fit)) {
      base.issue ??= "Unknown destination fit mode";
      return base;
    }
    if (input.size() !== 2 + expected[base.fit]) {
      base.issue ??= "Destination operand count differs from fit mode";
      return base;
    }
    for (let i = 2; i < input.size(); i++) {
      const v = input.get(i) === PDFNull ? null : (asNumber(input.lookup(i)) ?? null);
      if (v === null && (input.get(i) !== PDFNull || base.fit === "FitR"))
        base.issue ??= "Invalid destination coordinate";
      base.coordinates.push(v);
    }
    return base;
  }
  function navigate(owner: PDFDict): Destination | null {
    const direct = entry(owner, "Dest"),
      action = dictAt(owner, "A");
    if (direct) return resolve(direct);
    if (!action) return null;
    const type = nameAt(action, "S");
    if (type === "GoTo") return resolve(entry(action, "D"));
    if (type === "GoToR" || type === "GoToE") {
      const result = resolve(entry(action, "D"), true);
      result.target = fileOf(entry(action, "F"));
      return result;
    }
    const result = blank("external");
    result.fit = type ?? null;
    if (type === "URI") result.target = textAt(action, "URI") ?? null;
    if (type === "Named") result.target = nameAt(action, "N") ?? null;
    return result;
  }
  const outlines: OutlineItem[] = [],
    visited = new Set<PDFDict>();
  function children(parent: PDFDict, depth: number, path: string) {
    if (depth > 48) {
      issues.push({ path, message: "Outline nesting limit exceeded" });
      return;
    }
    let item = dictAt(parent, "First"),
      prior: PDFDict | undefined;
    let index = 0;
    while (item) {
      const position = path + "/" + ++index;
      if (visited.has(item) || visited.size > 200000) {
        issues.push({ path: position, message: "Repeated or cyclic outline node" });
        break;
      }
      visited.add(item);
      if (dictAt(item, "Parent") !== parent)
        issues.push({ path: position, message: "Outline parent pointer differs" });
      if (dictAt(item, "Prev") !== prior)
        issues.push({ path: position, message: "Outline previous-sibling pointer differs" });
      const count = numberAt(item, "Count") ?? null,
        title = textAt(item, "Title") ?? "";
      if (!title) issues.push({ path: position, message: "Outline title is empty" });
      const destination = navigate(item);
      outlines.push({
        path: position,
        title,
        depth,
        open: count !== null && count > 0,
        declaredCount: count,
        destination,
      });
      if (destination?.issue) issues.push({ path: position, message: destination.issue });
      if (dictAt(item, "First")) children(item, depth + 1, position);
      prior = item;
      item = dictAt(item, "Next");
    }
    if (prior !== dictAt(parent, "Last"))
      issues.push({ path, message: "Outline last-sibling pointer differs" });
  }
  const root = dictAt(doc.catalog, "Outlines");
  if (root) children(root, 0, "outlines");
  const links = doc.getPages().flatMap((page, index) => {
    const unit = numberAt(page.node, "UserUnit") ?? 1;
    return elements(entry(page.node, "Annots")).flatMap((value, i) => {
      const annotation = asDict(value);
      if (!annotation || nameAt(annotation, "Subtype") !== "Link") return [];
      const path = "page/" + (index + 1) + "/annotation/" + (i + 1),
        destination = navigate(annotation);
      if (!destination || destination.issue)
        issues.push({ path, message: destination?.issue ?? "Link has no destination or action" });
      return [
        {
          page: index + 1,
          label: pageLabels[index].label,
          path,
          rect: boxFrom(entry(annotation, "Rect"), unit),
          destination,
        },
      ];
    });
  });
  const destinations = [...names].map(([key, value]) => {
    const result = resolve(value);
    if (result.issue) issues.push({ path: sources.get(key)! + "/" + key, message: result.issue });
    return { name: key, source: sources.get(key)!, destination: result };
  });
  return { pages: pageLabels, links, outlines, destinations, issues };
}
