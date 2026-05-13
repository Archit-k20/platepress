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
export function compileToUnicode(data: Uint8Array) {
  if (data.length > 8 * 1024 * 1024) throw new Error("ToUnicode CMap byte limit exceeded");
  const list = tokens(Buffer.from(data).toString("latin1"));
  const spaces: Range[] = [],
    mappings: Mapping[] = [],
    bases: string[] = [];
  for (let i = 0; i < list.length; i++) {
    const op = list[i].value;
    if (op === "usecmap") {
      bases.push(list[i - 1]?.value ?? "(unknown)");
      continue;
    }
    if (!["begincodespacerange", "beginbfchar", "beginbfrange"].includes(op)) continue;
    const count = list[i - 1]?.value ?? "";
    if (!/^\d+$/.test(count) || Number(count) > 65536)
      throw new Error("Invalid CMap block row count");
    for (let j = 0; j < Number(count); j++) {
      const a = hex(list[++i]);
      if (op === "begincodespacerange") {
        spaces.push(range(a, hex(list[++i])));
        continue;
      }
      if (op === "beginbfchar") {
        mappings.push({ ...range(a, a), to: destination(hex(list[++i])) });
        continue;
      }
      const r = range(a, hex(list[++i])),
        next = list[++i];
      if (next?.value === "[") {
        const to: string[] = [];
        while (list[++i] && list[i].value !== "]") to.push(destination(hex(list[i])));
        if (list[i]?.value !== "]" || to.length !== r.last - r.first + 1)
          throw new Error("Unicode array length differs from source range");
        mappings.push({ ...r, to });
      } else mappings.push({ ...r, to: destination(hex(next)) });
    }
    if (list[++i]?.value !== op.replace("begin", "end"))
      throw new Error("CMap block has a missing end marker or wrong row count");
  }
  const byLength = buckets(spaces, "codespace"),
    byMapping = buckets(mappings, "Unicode mapping");
  for (const [width, group] of byMapping)
    for (const m of group) {
      const first = find(byLength.get(width) ?? [], m.first),
        last = find(byLength.get(width) ?? [], m.last);
      if ((!first || first !== last) && !bases.length)
        throw new Error("Unicode mapping lies outside declared codespace");
    }
  const widths = [...byLength.keys()].sort((a, b) => a - b);
  // Cross-width prefix collisions would make code segmentation ambiguous.
  for (let i = 0; i < widths.length; i++)
    for (let j = i + 1; j < widths.length; j++) {
      const short = byLength.get(widths[i])!,
        factor = 256 ** (widths[j] - widths[i]);
      for (const long of byLength.get(widths[j])!) {
        const a = Math.floor(long.first / factor),
          b = Math.floor(long.last / factor);
        let lo = 0,
          hi = short.length;
        while (lo < hi) {
          const k = (lo + hi) >> 1;
          if (short[k].last < a) lo = k + 1;
          else hi = k;
        }
        if (lo < short.length && short[lo].first <= b)
          throw new Error("Ambiguous multibyte codespace prefix");
      }
    }
  function decode(input: Uint8Array): DecodedCode[] {
    if (input.length > 1_000_000) throw new Error("Encoded sample exceeds one million bytes");
    const out: DecodedCode[] = [];
    for (let at = 0; at < input.length;) {
      let match = 0,
        code = 0;
      for (let length = 1; length <= 4 && at + length <= input.length; length++) {
        code = code * 256 + input[at + length - 1];
        if (find(byLength.get(length) ?? [], code)) {
          match = length;
          break;
        }
      }
      const consumed = match || 1;
      const row: DecodedCode = {
        offset: at,
        bytes: Buffer.from(input.subarray(at, at + consumed))
          .toString("hex")
          .toUpperCase(),
        unicode: null,
        status: match ? "unmapped" : "outside-codespace",
      };
      const mapping = match ? find(byMapping.get(match) ?? [], code) : undefined;
      if (mapping) {
        try {
          const i = code - mapping.first;
          const value =
            typeof mapping.to === "string"
              ? addCode(mapping.to, i)
              : Buffer.from(mapping.to[i], "hex");
          row.unicode = decoder.decode(value);
          row.status = "mapped";
        } catch {
          row.status = "invalid-utf16";
        }
      }
      out.push(row);
      at += consumed;
    }
    return out;
  }
  return {
    codespaces: spaces,
    records: mappings.length,
    mappedCodes: mappings.reduce((n, m) => n + m.last - m.first + 1, 0),
    bases,
    decode,
  };
}
