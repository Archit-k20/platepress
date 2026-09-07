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
      if (phase === "identifier" && !explicit) fail("expected a file identifier on the first line");
      table = newTable(explicit ? line.join(" ") : tables[0].identifier);
      width = undefined;
      height = undefined;
      phase = "header";
      if (explicit) continue;
    }
    if (phase === "format") {
      if (head === "END_DATA_FORMAT") {
        if (rest.length) fail("trailing tokens after END_DATA_FORMAT");
        if (table.fields.length !== width) fail("declared field count differs from field names");
        if (new Set(table.fields).size !== table.fields.length) fail("repeated field name");
        phase = "after-format";
      } else {
        if (line.some((k) => !validName(k) || keywords.has(k))) fail("invalid field name");
        table.fields.push(...line);
        if (table.fields.length > width!) fail("too many field names");
      }
      continue;
    }
    if (phase === "rows") {
      if (head === "END_DATA" && line.length === 1 && table.rows.length === height) {
        tables.push(table);
        phase = "next";
        if (tables.length > 1024) fail("too many measurement tables");
      } else {
        if (line.length !== width) fail("sample has " + line.length + " cells, expected " + width);
        if (table.rows.length >= height!) fail("more data rows than declared");
        table.rows.push(line);
      }
      continue;
    }
    if (head === "NUMBER_OF_FIELDS" || head === "NUMBER_OF_SETS") {
      const fields = head === "NUMBER_OF_FIELDS";
      if ((fields && phase !== "header") || (!fields && phase !== "after-format"))
        fail(head + " is out of order");
      if (rest.length !== 1 || !/^\d+$/.test(rest[0]))
        fail(head + " requires a nonnegative integer");
      const n = Number(rest[0]);
      if (fields) {
        if (width !== undefined || n < 1 || n > 4096) fail("invalid or duplicate field count");
        width = n;
      } else {
        if (height !== undefined || n > 1_000_000) fail("invalid or duplicate row count");
        height = n;
      }
    } else if (head === "BEGIN_DATA_FORMAT") {
      if (rest.length || phase !== "header" || width === undefined)
        fail("expected NUMBER_OF_FIELDS before the field section");
      phase = "format";
    } else if (head === "BEGIN_DATA") {
      if (rest.length || phase !== "after-format" || height === undefined)
        fail("expected NUMBER_OF_SETS before the data section");
      phase = "rows";
    } else if (head === "KEYWORD") {
      if (phase !== "header" || rest.length !== 1 || !validName(rest[0]))
        fail("invalid keyword declaration");
      if (!table.keywords.includes(rest[0])) table.keywords.push(rest[0]);
    } else {
      if (phase !== "header" || !validName(head) || keywords.has(head) || !rest.length)
        fail("unexpected metadata or section boundary");
      if (Object.hasOwn(table.properties, head)) fail("duplicate property " + head);
      table.properties[head] = rest;
    }
  }
  if (phase !== "next" || !tables.length)
    throw new MeasurementSyntaxError(lines.length, "measurement table is incomplete");
  return { tables };
}
function quote(value: string) {
  if (/[\r\n\0]/.test(value)) throw new Error("CGATS token contains an invalid line break or NUL");
  return !value || /[\s"#]/.test(value) ? '"' + value.replaceAll('"', '""') + '"' : value;
}
export function serializeMeasurementFile(doc: CgatsDocument) {
  const out: string[] = [];
  for (const t of doc.tables) {
    out.push(t.identifier);
    for (const key of t.keywords) out.push("KEYWORD " + quote(key));
    for (const [field, values] of Object.entries(t.properties))
      out.push([field, ...values.map(quote)].join(" "));
    out.push(
      "NUMBER_OF_FIELDS " + t.fields.length,
      "BEGIN_DATA_FORMAT",
      t.fields.join("\t"),
      "END_DATA_FORMAT"
    );
    out.push("NUMBER_OF_SETS " + t.rows.length, "BEGIN_DATA");
    for (const row of t.rows) out.push(row.map(quote).join("\t"));
    out.push("END_DATA", "");
  }
  const text = out.join("\n");
  parseMeasurementFile(text);
  return text;
}
export function fieldIndices(table: CgatsTable, required: readonly string[]) {
  return required.map((field) => {
    const i = table.fields.indexOf(field);
    if (i < 0) throw new Error("Measurement table lacks field " + field);
    return i;
  });
}
export function tableAt(doc: CgatsDocument, oneBased = 1) {
  if (!Number.isInteger(oneBased) || oneBased < 1 || oneBased > doc.tables.length)
    throw new Error("Table selection is out of range");
  return doc.tables[oneBased - 1];
}
