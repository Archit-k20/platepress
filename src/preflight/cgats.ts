/** ASCII measurement tables. Cells stay strings until their field semantics are known. */
export interface CgatsTable {
  identifier: string;
  properties: Record<string, string[]>;
  keywords: string[];
  fields: string[];
  rows: string[][];
}
export interface CgatsDocument {
  tables: CgatsTable[];
}
export class MeasurementSyntaxError extends Error {
  constructor(
    readonly line: number,
    detail: string
  ) {
    super("Measurement file, line " + line + ": " + detail);
    this.name = "MeasurementSyntaxError";
  }
}
const numberText = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/;
export function fieldNumber(text: string, field: string, sample: string) {
  if (!numberText.test(text) || !Number.isFinite(Number(text)))
    throw new Error("Invalid " + field + " in sample " + sample);
  return Number(text);
}
function lineTokens(line: string, lineIndex: number) {
  const out: string[] = [];
  let i = 0;
  while (i < line.length) {
    while (i < line.length && /[ \t]/.test(line[i])) i++;
    if (i >= line.length || line[i] === "#") break;
    if (line[i] === '"') {
      let value = "",
        closed = false;
      i++;
      while (i < line.length) {
        const ch = line[i++];
        if (ch === '"') {
          if (line[i] === '"') {
            value += '"';
            i++;
            continue;
          }
          closed = true;
          break;
        }
        value += ch;
      }
      if (!closed) throw new MeasurementSyntaxError(lineIndex, "unterminated quoted string");
      if (i < line.length && !/[ \t#]/.test(line[i]))
        throw new MeasurementSyntaxError(lineIndex, "expected whitespace after a quoted token");
      out.push(value);
    } else {
      const first = i;
      while (i < line.length && !/[ \t#]/.test(line[i])) {
        if (line[i] === '"')
          throw new MeasurementSyntaxError(lineIndex, "unexpected quote inside a bare token");
        i++;
      }
      out.push(line.slice(first, i));
    }
  }
  return out;
}
const keywords = new Set([
  "NUMBER_OF_FIELDS",
  "BEGIN_DATA_FORMAT",
  "END_DATA_FORMAT",
  "NUMBER_OF_SETS",
  "BEGIN_DATA",
  "END_DATA",
]);
function validName(name: string) {
  return /^[A-Za-z_][A-Za-z0-9_.:-]*$/.test(name);
}
function newTable(identifier: string): CgatsTable {
  return {
    identifier,
    properties: Object.create(null) as Record<string, string[]>,
    keywords: [],
    fields: [],
    rows: [],
  };
}
export function parseMeasurementFile(input: string): CgatsDocument {
  if (input.length > 128 * 1024 * 1024)
    throw new Error("Measurement file exceeds the 128 MiB limit");
  if (input.includes("\0")) throw new Error("NUL in measurement file");
  const lines = input.replace(/^\uFEFF/, "").split(/\r\n|\r|\n/);
  const tables: CgatsTable[] = [];
  let phase: "identifier" | "header" | "format" | "rows" | "after-format" | "next" = "identifier";
  let table = newTable(""),
    width: number | undefined,
    height: number | undefined;
  for (let i = 0; i < lines.length; i++) {
    const at = i + 1,
      line = lineTokens(lines[i], at);
    if (!line.length) continue;
    const [head, ...rest] = line;
    const fail = (msg: string): never => {
      throw new MeasurementSyntaxError(at, msg);
    };
    if (phase === "identifier" || phase === "next") {
      const explicit =
        (line.length === 1 && !keywords.has(head) && head !== "KEYWORD") ||
        (head === "ISO" && rest.length === 1 && rest[0] === "28178");
