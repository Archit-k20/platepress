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
