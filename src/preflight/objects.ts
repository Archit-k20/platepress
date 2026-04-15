import {
  PDFName,
  PDFDict,
  PDFArray,
  PDFBool,
  PDFNumber,
  PDFString,
  PDFHexString,
  PDFStream,
  PDFRawStream,
  decodePDFRawStream,
  type PDFObject,
} from "pdf-lib";
import type { Bounds } from "./geometry.js";

export function entry(dict: PDFDict | undefined, key: string) {
  return dict?.lookup(PDFName.of(key));
}
export function asDict(obj: PDFObject | undefined) {
  if (obj instanceof PDFStream) return obj.dict;
  return obj instanceof PDFDict ? obj : undefined;
}
export function asNumber(obj: PDFObject | undefined) {
  const n = obj instanceof PDFNumber ? obj.asNumber() : NaN;
  return Number.isFinite(n) ? n : undefined;
}
export function asName(obj: PDFObject | undefined) {
  return obj instanceof PDFName ? obj.decodeText() : undefined;
}
export function asText(obj: PDFObject | undefined) {
  return obj instanceof PDFString || obj instanceof PDFHexString ? obj.decodeText() : undefined;
}
export const numberAt = (dict: PDFDict | undefined, key: string) => asNumber(entry(dict, key));
export const nameAt = (dict: PDFDict | undefined, key: string) => asName(entry(dict, key));
export const textAt = (dict: PDFDict | undefined, key: string) => asText(entry(dict, key));
export const dictAt = (dict: PDFDict | undefined, key: string) => asDict(entry(dict, key));
export function boolAt(dict: PDFDict | undefined, key: string) {
  const value = entry(dict, key);
  return value instanceof PDFBool ? value.asBoolean() : undefined;
}
export function elements(obj: PDFObject | undefined): (PDFObject | undefined)[] {
  return obj instanceof PDFArray ? Array.from({ length: obj.size() }, (_, i) => obj.lookup(i)) : [];
}
export function numbers(obj: PDFObject | undefined) {
  if (!(obj instanceof PDFArray)) return undefined;
  const values = elements(obj).map(asNumber);
  return values.every((n): n is number => n !== undefined) ? values : undefined;
}
export function boxFrom(obj: PDFObject | undefined, scale = 1): Bounds | null {
  const v = numbers(obj);
  if (!v || v.length !== 4) return null;
  return { left: v[0] * scale, bottom: v[1] * scale, right: v[2] * scale, top: v[3] * scale };
}
export function filters(dict: PDFDict) {
  const f = entry(dict, "Filter");
  if (!f) return [];
  return (f instanceof PDFArray ? elements(f) : [f]).map((x) => asName(x) ?? "Unknown");
}
export function resource(dict: PDFDict | undefined, category: string, key: string) {
  return entry(dictAt(dict, category), key);
}
export function streamBytes(stream: PDFStream, remaining: number): Uint8Array {
  if (remaining <= 0) throw new Error("Decoded content budget exceeded");
  const encodings = filters(stream.dict);
  let bytes: Uint8Array;
  if (!(stream instanceof PDFRawStream) || !encodings.length) bytes = stream.getContents();
  else if (encodings.length === 1 && encodings[0] === "FlateDecode") {
    bytes = inflateSync(stream.getContents(), { maxOutputLength: remaining + 1 });
  } else {
    // pdf-lib preallocates the requested length. Request bounded chunks so a
    // page with many small content streams does not reserve the entire budget
    // for every stream.
    const reader = decodePDFRawStream(stream),
      chunks: Uint8Array[] = [];
    let size = 0;
    for (;;) {
      const wanted = Math.min(32768, remaining + 1 - size);
      const chunk = reader.getBytes(wanted);
      size += chunk.length;
      if (size > remaining) throw new Error("Decoded content budget exceeded");
      if (chunk.length)
        chunks.push(new Uint8Array(chunk.buffer, chunk.byteOffset, chunk.byteLength));
      if (chunk.length < wanted) break;
    }
    bytes = Buffer.concat(chunks, size);
  }
  if (bytes.length > remaining) throw new Error("Decoded content budget exceeded");
  return new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength);
}
import { inflateSync } from "node:zlib";
