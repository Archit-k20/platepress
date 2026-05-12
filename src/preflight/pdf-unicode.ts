/** Parse the declarative mappings in embedded ToUnicode CMaps. No PostScript executes. */
interface Mark {
  value: string;
  at: number;
}
interface Range {
  bytes: number;
  first: number;
  last: number;
}
interface Mapping extends Range {
  to: string | string[];
}
export interface DecodedCode {
  offset: number;
  bytes: string;
  unicode: string | null;
  status: "mapped" | "unmapped" | "outside-codespace" | "invalid-utf16";
}
const decoder = new TextDecoder("utf-16be", { fatal: true, ignoreBOM: true });
function tokens(text: string): Mark[] {
  const result: Mark[] = [];
  let i = 0;
  while (i < text.length) {
    if (/[\x00\t\n\f\r ]/.test(text[i])) {
      i++;
      continue;
    }
    if (text[i] === "%") {
      while (i < text.length && !/[\r\n]/.test(text[i])) i++;
      continue;
    }
    const at = i,
      ch = text[i++];
    if (ch === "(") {
      let nesting = 1;
      while (i < text.length && nesting) {
        const c = text[i++];
        if (c === "\\") {
          if (i < text.length) i++;
        } else if (c === "(") nesting++;
        else if (c === ")") nesting--;
      }
      if (nesting) throw new Error("Unterminated CMap string");
      result.push({ at, value: "(string)" });
    } else if (ch === "<" && text[i] !== "<") {
      const start = i;
      while (i < text.length && text[i] !== ">") i++;
      if (i === text.length) throw new Error("Unterminated CMap hex value at " + at);
      const value = text.slice(start, i++).replace(/[\x00\t\n\f\r ]/g, "");
      if (!/^[\da-fA-F]+$/.test(value) || value.length % 2)
        throw new Error("Invalid CMap hex bytes at " + at);
      result.push({ at, value: "<" + value.toUpperCase() + ">" });
    } else if ((ch === "<" || ch === ">") && text[i] === ch) {
      i++;
      result.push({ at, value: ch + ch });
    } else if ("[]{}>)".includes(ch)) {
      result.push({ at, value: ch });
    } else {
      while (i < text.length && !/[\s\0()<>\[\]{}%/]/.test(text[i])) i++;
      result.push({ at, value: text.slice(at, i) });
    }
    if (result.length > 1_000_000) throw new Error("ToUnicode CMap token limit exceeded");
  }
  return result;
}
function hex(mark: Mark | undefined) {
  if (!mark || !/^<[0-9A-F]+>$/.test(mark.value))
    throw new Error("Expected a CMap hex string at " + (mark?.at ?? "end"));
  return mark.value.slice(1, -1);
}
function range(a: string, b: string): Range {
  if (a.length !== b.length || a.length > 8)
    throw new Error("Character codes must have matching 1–4 byte widths");
  const first = parseInt(a, 16),
    last = parseInt(b, 16);
  if (first > last) throw new Error("Reversed CMap character range");
  return { bytes: a.length / 2, first, last };
}
function find<T extends Range>(bucket: T[], code: number): T | undefined {
  let lo = 0,
    hi = bucket.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (bucket[mid].last < code) lo = mid + 1;
    else hi = mid;
  }
  const r = bucket[lo];
  return r && r.first <= code ? r : undefined;
}
function buckets<T extends Range>(ranges: T[], name: string) {
  const byWidth = new Map<number, T[]>();
  for (const r of ranges) {
    const b = byWidth.get(r.bytes);
    if (b) b.push(r);
    else byWidth.set(r.bytes, [r]);
  }
  for (const b of byWidth.values()) {
    b.sort((x, y) => x.first - y.first);
    for (let i = 1; i < b.length; i++)
      if (b[i].first <= b[i - 1].last) throw new Error("Overlapping " + name + " ranges");
  }
  return byWidth;
}
function destination(value: string) {
  if (value.length % 4 || value.length > 2048)
    throw new Error("Unicode destination must be bounded UTF-16BE code units");
  return value;
}
function addCode(hex: string, step: number) {
  const bytes = Buffer.from(hex, "hex");
  for (let i = bytes.length - 1; i >= 0 && step; i--) {
    const v = bytes[i] + step;
    bytes[i] = v & 255;
    step = Math.floor(v / 256);
  }
  if (step) throw new Error("Unicode range exceeds destination width");
  return bytes;
}
