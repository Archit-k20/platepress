import { PDFDict, PDFDocument, PDFStream } from "pdf-lib";
import { z } from "zod";
import { asDict, asName, dictAt, elements, entry, nameAt, streamBytes } from "./objects.js";
import { describeFont } from "./resources.js";
import { inspectFontProgram, type FontProgram } from "./font-program.js";
import { compileToUnicode, type DecodedCode } from "./pdf-unicode.js";
import { pdfWidthMap, type PdfAdvance } from "./font-metrics.js";
import type { FontDescription } from "./model.js";
const options = z.strictObject({
  pages: z.array(z.number().int().min(1)).min(1).optional(),
  text: z.string().max(8192).default(""),
  encodedHex: z
    .string()
    .regex(/^(?:[0-9a-fA-F]{2})*$/)
    .max(8192)
    .default(""),
  metricCodes: z.array(z.number().int().min(0).max(65535)).max(8192).default([]),
  maximumProgramBytes: z
    .number()
    .int()
    .positive()
    .max(128 * 1024 * 1024)
    .default(64 * 1024 * 1024),
});
export type FontAuditOptions = z.input<typeof options>;
interface FontRecord {
  font: FontDescription;
  locations: { page: number; path: string }[];
  programs: {
    stream: string;
    subtype: string | null;
    index: number | null;
    issue: string | null;
  }[];
  unicode: {
    named: string | null;
    bases: string[];
    ranges: number | null;
    codes: number | null;
    decoded: DecodedCode[];
    issue: string | null;
  };
  metricSets: {
    font: string;
    kind: string | null;
    horizontalRuns: number;
    verticalRuns: number;
    advances: PdfAdvance[];
    issue: string | null;
  }[];
}
function inspectUnicode(font: PDFDict, sample: Uint8Array): FontRecord["unicode"] {
  const stream = entry(font, "ToUnicode");
  const result: FontRecord["unicode"] = {
    named: asName(stream) ?? null,
    bases: [],
    ranges: null,
    codes: null,
    decoded: [],
    issue: null,
  };
  if (!(stream instanceof PDFStream)) return result;
  try {
    const cmap = compileToUnicode(streamBytes(stream, 8 * 1024 * 1024));
    const inherited = entry(stream.dict, "UseCMap");
    result.bases = cmap.bases;
    if (inherited) result.bases.push(asName(inherited) ?? "(embedded base CMap)");
    result.ranges = cmap.records;
    result.codes = cmap.mappedCodes;
    result.decoded = cmap.decode(sample);
  } catch (e) {
    result.issue = e instanceof Error ? e.message : String(e);
  }
  return result;
}
export async function auditDocumentFonts(bytes: Uint8Array, input: unknown = {}) {
  const settings = options.parse(input),
    doc = await PDFDocument.load(bytes, { updateMetadata: false });
  const pages = settings.pages ?? Array.from({ length: doc.getPageCount() }, (_, i) => i + 1);
  if (pages.some((n) => n > doc.getPageCount()))
    throw new Error("Font audit page exceeds document count");
  const fonts: FontRecord[] = [],
    programs: FontProgram[] = [],
    issues: { page: number; path: string; reason: string }[] = [];
  const records = new WeakMap<PDFDict, FontRecord>(),
    programCache = new WeakMap<PDFStream, { index: number | null; issue: string | null }>();
  const sample = Buffer.from(settings.encodedHex, "hex");
  let decodedBytes = 0,
    visits = 0;
  function program(stream: PDFStream) {
    const seen = programCache.get(stream);
    if (seen) return seen;
    const record = { index: null as number | null, issue: null as string | null };
    try {
      const raw = streamBytes(stream, settings.maximumProgramBytes - decodedBytes);
      decodedBytes += raw.length;
      const visited = inspectFontProgram(raw, settings.text);
      record.index = programs.length;
      programs.push(visited);
    } catch (e) {
      record.issue = e instanceof Error ? e.message : String(e);
    }
    programCache.set(stream, record);
    return record;
  }
  function visitFont(font: PDFDict, page: number, path: string) {
    let item = records.get(font);
    if (item) {
      item.locations.push({ page, path });
      return;
    }
    item = {
      font: describeFont(font),
      locations: [{ page, path }],
      programs: [],
      unicode: inspectUnicode(font, sample),
      metricSets: [],
    };
    records.set(font, item);
    fonts.push(item);
    const parts =
      item.font.subtype === "Type0" ? elements(entry(font, "DescendantFonts")).map(asDict) : [font];
    for (const part of parts) {
      if (!part) continue;
      const metrics: FontRecord["metricSets"][number] = {
        font: nameAt(part, "BaseFont") ?? "Unnamed",
        kind: null,
        horizontalRuns: 0,
        verticalRuns: 0,
        advances: [],
        issue: null,
      };
      try {
        const map = pdfWidthMap(part);
        metrics.kind = map.kind;
        metrics.horizontalRuns = map.horizontalRuns;
        metrics.verticalRuns = map.verticalRuns;
        metrics.advances = settings.metricCodes
          .filter((code) => map.kind === "cid" || code <= 255)
          .map(map.lookup);
      } catch (e) {
        metrics.issue = e instanceof Error ? e.message : String(e);
      }
      item.metricSets.push(metrics);
      const descriptor = dictAt(part, "FontDescriptor");
      for (const k of ["FontFile", "FontFile2", "FontFile3"]) {
        const stream = entry(descriptor, k);
        if (stream instanceof PDFStream)
          item.programs.push({
            stream: k,
            subtype: nameAt(stream.dict, "Subtype") ?? null,
            ...program(stream),
          });
      }
    }
  }
  for (const page of new Set(pages)) {
    const active = new Set<PDFDict>(),
      seenEdges = new Set<PDFDict>();
    function traverse(resources: PDFDict | undefined, path: string, depth: number) {
      if (!resources) return;
      if (depth > 64 || active.has(resources)) {
        issues.push({ page, path, reason: "Resource recursion or depth limit" });
        return;
      }
      if (++visits > 200000) throw new Error("Font resource traversal budget exceeded");
      // Shared dictionaries expose the same declarations. Record the first path
      // per page and skip re-expanding DAGs with many repeated references.
      if (seenEdges.has(resources)) return;
      seenEdges.add(resources);
      active.add(resources);
      const declarations = dictAt(resources, "Font");
      for (const [key] of declarations?.entries() ?? []) {
        const font = asDict(declarations!.lookup(key)),
          location = path + "/Font/" + encodeURIComponent(key.decodeText());
        if (!font) {
          issues.push({ page, path: location, reason: "Font resource is not a dictionary" });
          continue;
        }
        visitFont(font, page, location);
        if (nameAt(font, "Subtype") === "Type3")
          traverse(dictAt(font, "Resources"), location, depth + 1);
      }
      const gstates = dictAt(resources, "ExtGState");
      for (const [key] of gstates?.entries() ?? []) {
        const gs = asDict(gstates!.lookup(key)),
          font = asDict(elements(entry(gs, "Font"))[0]);
        if (font)
          visitFont(font, page, path + "/ExtGState/" + encodeURIComponent(key.decodeText()));
        const group = asDict(entry(dictAt(gs, "SMask"), "G"));
        if (group)
          traverse(
            dictAt(group, "Resources"),
            path + "/SMask/" + encodeURIComponent(key.decodeText()),
            depth + 1
          );
      }
      for (const category of ["XObject", "Pattern"]) {
        const group = dictAt(resources, category);
        for (const [key] of group?.entries() ?? []) {
          const object = asDict(group!.lookup(key));
          traverse(
            dictAt(object, "Resources"),
            path + "/" + category + "/" + encodeURIComponent(key.decodeText()),
            depth + 1
          );
        }
      }
      active.delete(resources);
    }
    const pg = doc.getPage(page - 1);
    traverse(pg.node.Resources(), "page", 0);
    for (const [i, a] of elements(entry(pg.node, "Annots")).entries()) {
      const appearances = dictAt(asDict(a), "AP");
      for (const [k] of appearances?.entries() ?? []) {
        const value = appearances!.lookup(k),
          path = "annotation/" + (i + 1) + "/" + k.decodeText();
        if (value instanceof PDFStream) traverse(dictAt(value.dict, "Resources"), path, 0);
        else if (value instanceof PDFDict)
          for (const [state] of value.entries()) {
            const v = asDict(value.lookup(state));
            traverse(
              dictAt(v, "Resources"),
              path + "/" + encodeURIComponent(state.decodeText()),
              0
            );
          }
      }
    }
  }
  return { pages: [...new Set(pages)], fonts, programs, decodedBytes, issues };
}
