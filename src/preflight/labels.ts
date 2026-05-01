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
