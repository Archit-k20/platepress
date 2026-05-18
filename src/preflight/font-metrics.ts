import { PDFArray, PDFDict } from "pdf-lib";
import { asNumber, dictAt, elements, entry, nameAt, numberAt, numbers } from "./objects.js";
interface Run {
  first: number;
  last: number;
  fixed: number[] | null;
  values: number[] | null;
}
function metricRuns(font: PDFDict, key: "W" | "W2", stride: number) {
  const obj = entry(font, key);
  if (!obj) return [];
  if (!(obj instanceof PDFArray)) throw new Error(key + " must be a CID width array");
  const parts = elements(obj),
    runs: Run[] = [];
  let cursor = 0;
  while (cursor < parts.length) {
    const first = asNumber(parts[cursor++]);
    if (first === undefined || !Number.isInteger(first) || first < 0 || first > 65535)
      throw new Error("Invalid initial CID in " + key);
    const second = parts[cursor++];
    if (second instanceof PDFArray) {
      const values = numbers(second);
      if (!values || !values.length || values.length % stride)
        throw new Error("Invalid explicit CID width list in " + key);
      const last = first + values.length / stride - 1;
      if (last > 65535) throw new Error("CID width list exceeds 16-bit range");
      runs.push({ first, last, fixed: null, values });
    } else {
      const last = asNumber(second);
      if (last === undefined || !Number.isInteger(last) || last < first || last > 65535)
        throw new Error("Invalid last CID in " + key);
      const fixed = parts.slice(cursor, cursor + stride).map(asNumber);
      if (fixed.length !== stride || !fixed.every((v): v is number => v !== undefined))
        throw new Error("Missing CID width in " + key);
      runs.push({ first, last, fixed, values: null });
      cursor += stride;
    }
  }
  runs.sort((a, b) => a.first - b.first);
  for (let i = 1; i < runs.length; i++)
    if (runs[i].first <= runs[i - 1].last)
      throw new Error("Overlapping CID width ranges in " + key);
  return runs;
}
function lookup(runs: Run[], code: number, stride: number) {
  let a = 0,
    b = runs.length;
  while (a < b) {
    const i = (a + b) >> 1;
    if (runs[i].last < code) a = i + 1;
    else b = i;
  }
  const run = runs[a];
  if (!run || code < run.first) return null;
  if (run.fixed) return run.fixed;
  const start = (code - run.first) * stride;
  return run.values!.slice(start, start + stride);
}
export interface PdfAdvance {
  code: number;
  width: number | null;
  verticalAdvance: number | null;
  originX: number | null;
  originY: number | null;
  source: "explicit" | "default" | "unknown";
}
export function pdfWidthMap(font: PDFDict) {
  const subtype = nameAt(font, "Subtype");
  const cid = subtype === "CIDFontType0" || subtype === "CIDFontType2";
  if (cid) {
    const horizontal = metricRuns(font, "W", 1),
      vertical = metricRuns(font, "W2", 3);
    const dw = numberAt(font, "DW") ?? 1000,
      dw2 = numbers(entry(font, "DW2")) ?? [880, -1000];
    if (dw2.length !== 2) throw new Error("DW2 requires a default vertical origin and advance");
    return {
      kind: "cid",
      horizontalRuns: horizontal.length,
      verticalRuns: vertical.length,
      lookup: (code: number): PdfAdvance => {
        if (!Number.isInteger(code) || code < 0 || code > 65535)
          throw new Error("CID outside PDF metric range");
        const h = lookup(horizontal, code, 1),
          v = lookup(vertical, code, 3);
        const width = h?.[0] ?? dw;
        return {
          code,
          width,
          verticalAdvance: v?.[0] ?? dw2[1],
          originX: v?.[1] ?? width / 2,
          originY: v?.[2] ?? dw2[0],
          source: h ? "explicit" : "default",
        };
      },
    };
  }
  const start = numberAt(font, "FirstChar") ?? 0,
    end = numberAt(font, "LastChar"),
    widths = numbers(entry(font, "Widths")) ?? [];
  const missing = numberAt(dictAt(font, "FontDescriptor"), "MissingWidth");
  if (
    widths.length &&
    (end === undefined || end - start + 1 !== widths.length || start < 0 || end > 255)
  )
    throw new Error("Widths array does not match FirstChar and LastChar");
  return {
    kind: "simple",
    horizontalRuns: widths.length ? 1 : 0,
    verticalRuns: 0,
    lookup: (code: number): PdfAdvance => {
      if (!Number.isInteger(code) || code < 0 || code > 255)
        throw new Error("Simple font code outside single-byte range");
      const explicit = widths[code - start],
        width = explicit ?? missing ?? null;
      return {
        code,
        width,
        verticalAdvance: null,
        originX: null,
        originY: null,
        source: explicit !== undefined ? "explicit" : missing !== undefined ? "default" : "unknown",
      };
    },
  };
}
