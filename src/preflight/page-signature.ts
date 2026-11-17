import { createHash } from "node:crypto";
import {
  PDFArray,
  PDFBool,
  PDFContext,
  PDFDict,
  PDFDocument,
  PDFHexString,
  PDFName,
  PDFNull,
  PDFNumber,
  PDFRef,
  PDFStream,
  PDFString,
  type PDFObject,
} from "pdf-lib";
import {
  asDict,
  dictAt,
  elements,
  entry,
  filters,
  nameAt,
  numberAt,
  streamBytes,
} from "./objects.js";
import { receiptHash } from "./fingerprint.js";
import { readLabels } from "./labels.js";

const sha = (bytes: Uint8Array) => createHash("sha256").update(bytes).digest("hex");
const ROOT_MAX_BYTES = 256 * 1024 * 1024;
function objectDigest(context: PDFContext) {
  const cache = new WeakMap<PDFObject, string>(),
    stack = new Map<PDFObject, number>();
  let processed = 0,
    decoded = 0;
  const warn = new Set<string>();
  function visit(value: PDFObject | undefined): string {
    if (!value) return receiptHash(["absent"]);
    if (value instanceof PDFRef) {
      const actual = context.lookup(value);
      if (!actual) throw new Error("An artwork dependency reference is unresolved");
      value = actual;
    }
    if (value === PDFNull) return receiptHash(["null"]);
    const existing = cache.get(value);
    if (existing) return existing;
    if (++processed > 500000) throw new Error("Artwork object graph exceeds object limit");
    if (stack.size > 128) throw new Error("Artwork object graph exceeds depth limit");
    const cycle = stack.get(value);
    if (cycle !== undefined) {
      warn.add("Cyclic dependency graph uses traversal-relative references");
      return receiptHash(["back-reference", stack.size - cycle]);
    }
    stack.set(value, stack.size);
    try {
      let digest: string;
      if (value instanceof PDFNumber) digest = receiptHash(["number", value.asNumber()]);
      else if (value instanceof PDFBool) digest = receiptHash(["boolean", value.asBoolean()]);
      else if (value instanceof PDFName) digest = receiptHash(["name", value.decodeText()]);
      else if (value instanceof PDFString || value instanceof PDFHexString)
        digest = receiptHash(["string", sha(value.asBytes())]);
      else if (value instanceof PDFArray)
        digest = receiptHash(["array", value.asArray().map(visit)]);
      else if (value instanceof PDFDict || value instanceof PDFStream) {
        const stream = value instanceof PDFStream ? value : null;
        const dict = value instanceof PDFDict ? value : value.dict;
        let body: string | null = null,
          ignoreEncoding = false;
        if (stream) {
          const f = filters(dict);
          // Preserve opaque codecs and predictors as stored to avoid declaring
          // pixel equality after decoding only part of a filter pipeline.
          const simple =
            f.every((x) =>
              [
                "FlateDecode",
                "ASCII85Decode",
                "ASCIIHexDecode",
                "RunLengthDecode",
                "LZWDecode",
              ].includes(x)
            ) && !entry(dict, "DecodeParms");
          if (simple) {
            const data = streamBytes(stream, ROOT_MAX_BYTES - decoded);
            decoded += data.length;
            body = sha(data);
            ignoreEncoding = true;
          } else body = sha(stream.getContents());
        }
        const entries = dict
          .keys()
          .map((k) => ({ name: k.decodeText(), key: k }))
          .filter(
            ({ name }) =>
              !(
                stream &&
                (name === "Length" ||
                  (ignoreEncoding && (name === "Filter" || name === "DecodeParms")))
              )
          );
        entries.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
        digest = receiptHash([
          stream ? "stream" : "dictionary",
          entries.map(({ name, key }) => [name, visit(dict.get(key))]),
          body,
        ]);
      } else throw new Error("Unsupported PDF dependency object " + value.constructor.name);
      cache.set(value, digest);
      return digest;
    } finally {
      stack.delete(value);
    }
  }
  return { visit, warnings: warn };
}
export interface PageSignature {
  number: number;
  label: string;
  explicitLabel: boolean;
  geometry: string | null;
  content: string | null;
  resources: string | null;
  annotations: string | null;
  artwork: string | null;
  issue: string | null;
}
export interface ArtworkManifest {
  source: string;
  size: number;
  pages: PageSignature[];
  outputIntents: string;
  layers: string;
  warnings: string[];
}
/** Hash page-local print dependencies independently of PDF object numbering.
 * A changed digest means a structural dependency changed; visual equivalence
 * after clipping and color management requires a rendered comparison. */
export async function artworkManifest(bytes: Uint8Array): Promise<ArtworkManifest> {
  if (bytes.length > ROOT_MAX_BYTES) throw new Error("Artwork manifest input exceeds 256 MiB");
  const doc = await PDFDocument.load(bytes, { updateMetadata: false }),
    labels = readLabels(doc);
  if (doc.getPageCount() > 4096) throw new Error("Artwork manifest page size limit exceeded");
  const graph = objectDigest(doc.context);
  const explicit = labels.ranges[0]?.first ?? Infinity;
  const outputIntents = graph.visit(entry(doc.catalog, "OutputIntents"));
  const layers = graph.visit(entry(doc.catalog, "OCProperties"));
  const pages: PageSignature[] = [];
  let contentBytes = 0;
  const contents = new WeakMap<PDFStream, Uint8Array>();
  for (const [i, page] of doc.getPages().entries()) {
    const record: PageSignature = {
      number: i + 1,
      label: labels.pages[i].label,
      explicitLabel: i + 1 >= explicit,
      geometry: null,
      content: null,
      resources: null,
      annotations: null,
      artwork: null,
      issue: null,
    };
    try {
      const boxes = [
        page.getMediaBox(),
        page.getCropBox(),
        page.getTrimBox(),
        page.getBleedBox(),
        page.getArtBox(),
      ];
      record.geometry = receiptHash({
        boxes,
        rotate: page.getRotation().angle,
        unit: numberAt(page.node, "UserUnit") ?? 1,
      });
      const raw = entry(page.node, "Contents"),
        streams = raw instanceof PDFArray ? elements(raw) : raw ? [raw] : [];
      const contentHash = createHash("sha256");
      for (const [index, value] of streams.entries()) {
        if (!(value instanceof PDFStream)) throw new Error("Page has an invalid content stream");
        let data = contents.get(value);
        if (!data) {
          data = streamBytes(value, ROOT_MAX_BYTES - contentBytes);
          contents.set(value, data);
          contentBytes += data.length;
        }
        if (index) contentHash.update("\n");
        contentHash.update(data);
      }
      record.content = contentHash.digest("hex");
      record.resources = receiptHash([
        graph.visit(page.node.Resources()),
        graph.visit(entry(page.node, "Group")),
      ]);
      const print = elements(entry(page.node, "Annots")).flatMap((obj) => {
        const a = asDict(obj),
          f = numberAt(a, "F") ?? 0;
        if (!a || !(f & 4) || f & 3) return [];
        // Preserve printing attributes and appearance stream dependencies while
        // excluding page/field backlinks, which would pull in unrelated pages.
        const attrs = [
          "Subtype",
          "Rect",
          "F",
          "AP",
          "AS",
          "Border",
          "BS",
          "C",
          "CA",
          "OC",
          "MK",
          "Contents",
          "DA",
          "Q",
          "QuadPoints",
          "InkList",
          "Vertices",
          "L",
          "LE",
          "RD",
          "LL",
          "LLE",
          "IC",
          "BE",
          "IT",
          "Open",
          "Name",
          "CL",
          "Measure",
        ];
        const attributes = attrs.map((k) => [k, graph.visit(entry(a, k))]);
        if (nameAt(a, "Subtype") === "Widget") {
          const seen = new Set<PDFDict>();
          let field: PDFDict | undefined = a;
          while (field) {
            if (seen.has(field) || seen.size > 64)
              throw new Error("Widget field hierarchy is cyclic or over-deep");
            seen.add(field);
            for (const key of [
              "FT",
              "Ff",
              "V",
              "DV",
              "DR",
              "DA",
              "Q",
              "Opt",
              "MaxLen",
              "TI",
              "I",
            ]) {
              const value = entry(field, key);
              if (value) attributes.push(["field/" + seen.size + "/" + key, graph.visit(value)]);
            }
            field = dictAt(field, "Parent");
          }
          const acro = dictAt(doc.catalog, "AcroForm");
          for (const key of ["NeedAppearances", "DR", "DA", "Q", "XFA"])
            attributes.push(["acro/" + key, graph.visit(entry(acro, key))]);
        }
        return [receiptHash(attributes)];
      });
      record.annotations = receiptHash(print);
      record.artwork = receiptHash([
        record.geometry,
        record.content,
        record.resources,
        record.annotations,
      ]);
    } catch (e) {
      record.issue = e instanceof Error ? e.message : String(e);
    }
    pages.push(record);
  }
  return {
    source: sha(bytes),
    size: bytes.length,
    pages,
    outputIntents,
    layers,
    warnings: [...labels.warnings, ...graph.warnings],
  };
}
