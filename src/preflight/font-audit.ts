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
