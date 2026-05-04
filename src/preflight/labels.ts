import { PDFDict, PDFDocument } from "pdf-lib";
import { asDict, asNumber, elements, entry, nameAt, numberAt, textAt } from "./objects.js";
import { z } from "zod";

export type NumberStyle = "D" | "R" | "r" | "A" | "a" | "";
export interface LabelRange {
  first: number;
  prefix: string;
  style: NumberStyle;
  start: number;
}
export interface NumberedPage {
  page: number;
  label: string;
  rangeFirst: number;
}
export interface LabelInventory {
  pages: NumberedPage[];
  ranges: LabelRange[];
  warnings: string[];
}
function roman(n: number) {
  if (n > 39999) throw new Error("Roman page number exceeds supported length");
  const entries: [number, string][] = [
    [1000, "M"],
    [900, "CM"],
    [500, "D"],
    [400, "CD"],
    [100, "C"],
    [90, "XC"],
    [50, "L"],
    [40, "XL"],
    [10, "X"],
    [9, "IX"],
    [5, "V"],
    [4, "IV"],
    [1, "I"],
  ];
  let s = "";
  for (const [size, text] of entries) {
    while (n >= size) {
      s += text;
      n -= size;
    }
  }
  return s;
}
export function pageNumber(value: number, style: NumberStyle) {
  if (!Number.isSafeInteger(value) || value < 1)
    throw new Error("Page label number must be a positive integer");
  if (style === "") return "";
  if (style === "D") return String(value);
  if (style === "R" || style === "r") {
    const text = roman(value);
    return style === "r" ? text.toLowerCase() : text;
  }
  const repeated = Math.floor((value - 1) / 26) + 1;
  if (repeated > 4096) throw new Error("Alphabetic page number exceeds supported length");
  const code = (style === "A" ? 65 : 97) + ((value - 1) % 26);
  return String.fromCharCode(code).repeat(repeated);
}
export function expandLabels(ranges: LabelRange[], count: number): NumberedPage[] {
  if (!Number.isSafeInteger(count) || count < 0 || count > 1_000_000)
    throw new Error("Invalid number of pages for labels");
  const starts = [...ranges].sort((a, b) => a.first - b.first);
  for (const [i, start] of starts.entries()) {
    if (
      !Number.isInteger(start.first) ||
      start.first < 1 ||
      start.first > count ||
      (i > 0 && starts[i - 1].first === start.first)
    ) {
      throw new Error("Invalid or duplicate page label range start");
    }
    if (!Number.isInteger(start.start) || start.start < 1)
      throw new Error("Invalid initial page number");
  }
  if (!starts.length || starts[0].first > 1)
    starts.unshift({ first: 1, prefix: "", style: "D", start: 1 });
  let index = 0;
  return Array.from({ length: count }, (_, i) => {
    const page = i + 1;
    if (index + 1 < starts.length && starts[index + 1].first === page) index++;
    const { first, prefix, style, start } = starts[index];
    return { page, label: prefix + pageNumber(start + page - first, style), rangeFirst: first };
  });
}

export function readLabels(doc: PDFDocument): LabelInventory {
  const root = asDict(entry(doc.catalog, "PageLabels")),
    ranges: LabelRange[] = [],
    warnings: string[] = [];
  const visited = new Set<PDFDict>();
  const byFirst = new Set<number>();
  function walk(node: PDFDict, depth: number) {
    if (depth > 32 || visited.has(node)) {
      warnings.push("Cycle or depth limit in PageLabels number tree");
      return;
    }
    visited.add(node);
    const nums = elements(entry(node, "Nums"));
    if (nums.length % 2) warnings.push("PageLabels node has an unmatched key");
    for (let i = 0; i + 1 < nums.length; i += 2) {
      const index = asNumber(nums[i]),
        value = asDict(nums[i + 1]);
      if (
        index === undefined ||
        !Number.isInteger(index) ||
        index < 0 ||
        index >= doc.getPageCount() ||
        !value
      ) {
        warnings.push("Invalid page label key or value");
        continue;
      }
      const first = index + 1;
      if (byFirst.has(first)) {
        warnings.push("Duplicate page label key " + index);
        continue;
      }
      const mode = nameAt(value, "S") ?? "",
        start = numberAt(value, "St") ?? 1;
      if (!["D", "R", "r", "A", "a", ""].includes(mode) || !Number.isInteger(start) || start < 1) {
        warnings.push("Unsupported numbering at page " + first);
        continue;
      }
      byFirst.add(first);
      ranges.push({ first, style: mode as NumberStyle, start, prefix: textAt(value, "P") ?? "" });
    }
    for (const child of elements(entry(node, "Kids"))) {
      if (child instanceof PDFDict) walk(child, depth + 1);
      else warnings.push("Invalid PageLabels child");
    }
  }
  if (root) walk(root, 0);
  ranges.sort((a, b) => a.first - b.first);
  return { pages: expandLabels(ranges, doc.getPageCount()), ranges, warnings };
}
export async function inspectPageLabels(bytes: Uint8Array) {
  return readLabels(await PDFDocument.load(bytes, { updateMetadata: false }));
}

const pageRef = z.union([
  z.number().int().positive(),
  z.strictObject({ label: z.string(), occurrence: z.number().int().min(1).optional() }),
  z.strictObject({ fromEnd: z.number().int().min(1) }),
]);
const segmentSchema = z.strictObject({
  first: pageRef,
  last: pageRef.optional(),
  step: z.number().int().min(1).max(4096).default(1),
  parity: z.enum(["all", "odd", "even"]).default("all"),
});
export const pageSelectionSchema = z.strictObject({
  segments: z.array(segmentSchema).min(1).max(4096),
  duplicates: z.enum(["keep", "first", "reject"]).default("first"),
  order: z.enum(["as-requested", "document"]).default("as-requested"),
});
export type PageSelector = z.input<typeof pageSelectionSchema>;
export function selectPhysicalPages(inventory: LabelInventory, selector?: unknown): number[] {
  const count = inventory.pages.length;
  if (selector === undefined) return inventory.pages.map((p) => p.page);
  const spec = pageSelectionSchema.parse(selector);
  const labels = new Map<string, number[]>();
  for (const page of inventory.pages) {
    const group = labels.get(page.label);
    if (group) group.push(page.page);
    else labels.set(page.label, [page.page]);
  }
  function resolve(ref: z.infer<typeof pageRef>): number {
    const page =
      typeof ref === "number" ? ref : "fromEnd" in ref ? count - ref.fromEnd + 1 : undefined;
    if (page !== undefined) {
      if (page < 1 || page > count) throw new Error("Physical page outside document: " + page);
      return page;
    }
    if (typeof ref !== "object" || !("label" in ref)) throw new Error("Invalid page reference");
    const found = labels.get(ref.label);
    if (!found?.length) throw new Error("Unknown page label: " + ref.label);
    if (ref.occurrence === undefined && found.length > 1)
      throw new Error("Ambiguous page label: " + ref.label);
    const selected = found[(ref.occurrence ?? 1) - 1];
    if (!selected) throw new Error("Missing occurrence of page label: " + ref.label);
    return selected;
  }
  const pages: number[] = [],
    seen = new Set<number>();
  let iterations = 0;
  for (const segment of spec.segments) {
    const first = resolve(segment.first),
      last = segment.last === undefined ? first : resolve(segment.last);
    const direction = first <= last ? 1 : -1;
    for (let p = first; direction * (p - last) <= 0; p += direction * segment.step) {
      if (++iterations > 1_000_000)
        throw new Error("Page selection exceeds one million candidates");
      if (segment.parity !== "all" && (segment.parity === "even") !== (p % 2 === 0)) continue;
      if (seen.has(p)) {
        if (spec.duplicates === "reject") throw new Error("Repeated physical page: " + p);
        if (spec.duplicates === "first") continue;
      }
      pages.push(p);
      seen.add(p);
    }
  }
  if (!pages.length) throw new Error("Selection contains no physical pages");
  return spec.order === "document" ? pages.sort((a, b) => a - b) : pages;
}
