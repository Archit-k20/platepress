import { inflateSync } from "node:zlib";

export interface NameToken {
  kind: "name";
  value: string;
}
export interface BytesToken {
  kind: "bytes";
  bytes: number;
}
export interface DictToken {
  kind: "dict";
  entries: Map<string, Operand>;
}
export type Operand = number | boolean | null | NameToken | BytesToken | DictToken | Operand[];
export interface Operator {
  name: string;
  args: Operand[];
  offset: number;
}
export class ContentError extends Error {
  constructor(
    message: string,
    readonly offset: number
  ) {
    super(message + " at byte " + offset);
  }
}

const latin = (bytes: Uint8Array) =>
  Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength).toString("latin1");
const space = (b: number) => b === 0 || b === 9 || b === 10 || b === 12 || b === 13 || b === 32;
const delimiter = (b: number) => [40, 41, 60, 62, 91, 93, 123, 125, 47, 37].includes(b);
const digit = (b: number) => b >= 48 && b <= 57;
const hex = (b: number) => digit(b) || (b >= 65 && b <= 70) || (b >= 97 && b <= 102);
const octal = (b: number) => b >= 48 && b <= 55;
const operandName = (v: Operand | undefined) =>
  v && typeof v === "object" && "kind" in v && v.kind === "name" ? v.value : undefined;

export function nameOperand(value: Operand | undefined) {
  return operandName(value);
}

/** Read PDF content without expanding text strings or touching sampled image pixels. */
export class ContentReader {
  private pos = 0;
  private count = 0;
  constructor(
    private readonly data: Uint8Array,
    private readonly limit = 1_000_000
  ) {}

  *operations(): Generator<Operator> {
    let args: Operand[] = [];
    for (;;) {
      this.skipSpace();
      if (this.pos === this.data.length) {
        if (args.length) this.fail("Dangling operands at end of stream");
        return;
      }
      const offset = this.pos;
      const token = this.token(0);
      if (typeof token !== "string") {
        args.push(token);
        if (args.length > 100_000) this.fail("Too many operands before an operator");
        continue;
      }
      if (token === "BI") {
        if (args.length) this.fail("Operands before inline image");
        const dict = this.inline();
        yield { name: "BI", args: [dict], offset };
      } else {
        yield { name: token, args, offset };
      }
      args = [];
    }
  }

  private fail(message: string): never {
    throw new ContentError(message, this.pos);
  }
  private skipSpace() {
    while (this.pos < this.data.length) {
      if (space(this.data[this.pos])) {
        this.pos++;
        continue;
      }
      if (this.data[this.pos] !== 37) break;
      while (
        this.pos < this.data.length &&
        this.data[this.pos] !== 10 &&
        this.data[this.pos] !== 13
      )
        this.pos++;
    }
  }
  private word() {
    const from = this.pos;
    while (
      this.pos < this.data.length &&
      !space(this.data[this.pos]) &&
      !delimiter(this.data[this.pos])
    )
      this.pos++;
    if (this.pos === from) this.fail("Unexpected delimiter");
    return latin(this.data.subarray(from, this.pos));
  }
  private token(depth: number): Operand | string {
    if (++this.count > this.limit) this.fail("Content token budget exceeded");
    if (depth > 64) this.fail("Content operand nesting limit exceeded");
    this.skipSpace();
    const b = this.data[this.pos];
    if (b === undefined) this.fail("Expected operand");
    if (b === 47) return this.name();
    if (b === 40) return this.stringLiteral();
    if (b === 60 && this.data[this.pos + 1] !== 60) return this.hexString();
    if (b === 91) {
      this.pos++;
      const values: Operand[] = [];
      for (;;) {
        this.skipSpace();
        if (this.data[this.pos] === 93) {
          this.pos++;
          return values;
        }
        values.push(this.value(depth + 1));
      }
    }
    if (b === 60 && this.data[this.pos + 1] === 60) {
      this.pos += 2;
      const entries = new Map<string, Operand>();
      for (;;) {
        this.skipSpace();
        if (this.data[this.pos] === 62 && this.data[this.pos + 1] === 62) {
          this.pos += 2;
          return { kind: "dict", entries };
        }
        if (this.data[this.pos] !== 47) this.fail("Expected dictionary key");
        entries.set(this.name().value, this.value(depth + 1));
      }
    }
    const word = this.word();
    if (word === "true") return true;
    if (word === "false") return false;
    if (word === "null") return null;
    if (/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(word)) {
      const value = Number(word);
      if (!Number.isFinite(value)) this.fail("Nonfinite PDF number");
      return value;
    }
    return word;
  }
  private value(depth: number): Operand {
    const value = this.token(depth);
    if (typeof value === "string") this.fail("Operator within composite operand");
    return value;
  }
  private name(): NameToken {
    this.pos++;
    const bytes: number[] = [];
    while (
      this.pos < this.data.length &&
      !space(this.data[this.pos]) &&
      !delimiter(this.data[this.pos])
    ) {
      if (this.data[this.pos] === 35) {
        if (!hex(this.data[this.pos + 1]) || !hex(this.data[this.pos + 2]))
          this.fail("Invalid escape in PDF name");
        bytes.push(parseInt(latin(this.data.subarray(this.pos + 1, this.pos + 3)), 16));
        this.pos += 3;
      } else bytes.push(this.data[this.pos++]);
    }
    return { kind: "name", value: Buffer.from(bytes).toString("latin1") };
  }
  private stringLiteral(): BytesToken {
    this.pos++;
    let nest = 1,
      bytes = 0;
    while (this.pos < this.data.length) {
      const b = this.data[this.pos++];
      if (b === 92) {
        if (this.pos === this.data.length) this.fail("Unterminated string escape");
        const after = this.data[this.pos++];
        if (after === 10) continue;
        if (after === 13) {
          if (this.data[this.pos] === 10) this.pos++;
          continue;
        }
        if (octal(after)) for (let i = 0; i < 2 && octal(this.data[this.pos]); i++) this.pos++;
      } else if (b === 40) nest++;
      else if (b === 41 && --nest === 0) return { kind: "bytes", bytes };
      else if (b === 13 && this.data[this.pos] === 10) this.pos++;
      bytes++;
    }
    return this.fail("Unterminated literal string");
  }
  private hexString(): BytesToken {
    this.pos++;
    let digits = 0;
    while (this.pos < this.data.length) {
      const b = this.data[this.pos++];
      if (b === 62) return { kind: "bytes", bytes: Math.ceil(digits / 2) };
      if (!space(b)) {
        if (!hex(b)) this.fail("Invalid hexadecimal string");
        digits++;
      }
    }
    return this.fail("Unterminated hexadecimal string");
  }

  private inline(): DictToken {
    const fields = new Map<string, Operand>();
    for (;;) {
      this.skipSpace();
      if (this.data[this.pos] !== 47) {
        if (this.word() !== "ID") this.fail("Expected ID in inline image");
        break;
      }
      fields.set(this.name().value, this.value(1));
    }
    if (!space(this.data[this.pos])) this.fail("Missing inline image data separator");
    if (this.data[this.pos++] === 13 && this.data[this.pos] === 10) this.pos++;
    const field = (short: string, long: string) => fields.get(short) ?? fields.get(long);
    const filters = field("F", "Filter");
    const filter = Array.isArray(filters) ? operandName(filters[0]) : operandName(filters);
    const start = this.pos;
    if (!filters) {
      const w = field("W", "Width"),
        h = field("H", "Height");
      const mask = field("IM", "ImageMask") === true;
      const bits = field("BPC", "BitsPerComponent") ?? (mask ? 1 : undefined);
      const color = field("CS", "ColorSpace");
      const cs = Array.isArray(color) ? operandName(color[0]) : operandName(color);
      const channels =
        mask || ["G", "DeviceGray", "I", "Indexed"].includes(cs ?? "")
          ? 1
          : ["RGB", "DeviceRGB"].includes(cs ?? "")
            ? 3
            : ["CMYK", "DeviceCMYK"].includes(cs ?? "")
              ? 4
              : 0;
      if (
        typeof w !== "number" ||
        typeof h !== "number" ||
        typeof bits !== "number" ||
        !Number.isInteger(w) ||
        !Number.isInteger(h) ||
        w < 1 ||
        h < 1 ||
        ![1, 2, 4, 8, 16].includes(bits) ||
        !channels
      ) {
        this.fail("Cannot determine unfiltered inline image length");
      }
      this.pos += Math.ceil((w * bits * channels) / 8) * h;
    } else if (filter === "AHx" || filter === "ASCIIHexDecode") {
      const end = this.data.indexOf(62, start);
      if (end < 0) this.fail("Unterminated ASCIIHex inline image");
      this.pos = end + 1;
    } else if (filter === "A85" || filter === "ASCII85Decode") {
      while (
        this.pos < this.data.length &&
        !(this.data[this.pos] === 126 && this.data[this.pos + 1] === 62)
      )
        this.pos++;
      this.pos += 2;
    } else if (filter === "RL" || filter === "RunLengthDecode") {
      for (;;) {
        if (this.pos >= this.data.length) this.fail("Unterminated RunLength image");
        const n = this.data[this.pos++];
        if (n === 128) break;
        this.pos += n < 128 ? n + 1 : 1;
      }
    } else if (filter === "Fl" || filter === "FlateDecode") {
      try {
        const decoded = inflateSync(this.data.subarray(start), {
          info: true,
          maxOutputLength: 32 * 1024 * 1024,
        }) as unknown as { engine: { bytesWritten: number } };
        this.pos += decoded.engine.bytesWritten;
      } catch {
        this.fail("Cannot determine Flate inline image boundary");
      }
    } else this.fail("Unsupported inline image filter: " + (filter ?? "unknown"));
    if (this.pos > this.data.length || !space(this.data[this.pos]))
      this.fail("Invalid inline image length");
    this.skipSpace();
    if (this.word() !== "EI") this.fail("Expected EI after inline image data");
    return { kind: "dict", entries: fields };
  }
}
