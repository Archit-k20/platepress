// Platepress writes a portable subset of POSIX ustar: regular files, printable
// relative names, no link entries and fixed metadata. The finish block pair
// lets a reader detect a copy interrupted in transit.
const block = 512;
const limit = 512 * 1024 * 1024;
export interface Member {
  name: string;
  bytes: Uint8Array;
}
function checkName(name: string) {
  if (
    !name ||
    name.length > 100 ||
    !/^[A-Za-z0-9_.\/-]+$/.test(name) ||
    name.split("/").some((s) => s === "" || s === "." || s === "..")
  )
    throw new Error("Invalid packet member path: " + name);
}
function octalField(b: Buffer, offset: number, width: number, n: number) {
  const s = n.toString(8);
  if (s.length >= width || !Number.isSafeInteger(n) || n < 0)
    throw new Error("Tar value exceeds field width");
  b.write(s.padStart(width - 1, "0") + "\0", offset, width, "ascii");
}
function readOctal(b: Buffer, start: number, width: number) {
  const s = b
    .toString("latin1", start, start + width)
    .replace(/[\0 ]+$/, "")
    .trimStart();
  if (!/^[0-7]+$/.test(s)) throw new Error("Malformed packet header number");
  return parseInt(s, 8);
}
function checksum(header: Buffer) {
  let n = 0;
  for (let i = 0; i < block; i++) n += i >= 148 && i < 156 ? 32 : header[i];
  return n;
}
function keyName(set: Set<string>, name: string) {
  checkName(name);
  const key = name.toLowerCase();
  if (set.has(key)) throw new Error("Duplicate packet filename " + name);
  set.add(key);
}
export function writeArchive(members: Member[]) {
  const names = new Set<string>();
  let length = 2 * block;
  for (const m of members) {
    keyName(names, m.name);
    length += block + Math.ceil(m.bytes.byteLength / block) * block;
    if (length > limit) throw new Error("Handoff packet exceeds 512 MiB");
  }
  const out = Buffer.alloc(length);
  let pos = 0;
  for (const { name, bytes } of members) {
    const h = out.subarray(pos, pos + block);
    h.write(name, 0, 100, "ascii");
    octalField(h, 100, 8, 0o644);
    octalField(h, 108, 8, 0);
    octalField(h, 116, 8, 0);
    octalField(h, 124, 12, bytes.length);
    octalField(h, 136, 12, 0);
    h[156] = 48;
    h.write("ustar\0", 257, 6, "ascii");
    h.write("00", 263, 2, "ascii");
    h.write(checksum(h).toString(8).padStart(6, "0") + "\0 ", 148, 8, "ascii");
    pos += block;
    out.set(bytes, pos);
    pos += Math.ceil(bytes.length / block) * block;
  }
  return out;
}
function zero(b: Buffer) {
  return b.every((v) => v === 0);
}
export function readArchive(data: Uint8Array) {
  if (data.byteLength > limit || data.byteLength < 1024 || data.byteLength % block)
    throw new Error("Invalid handoff packet length");
  const buf = Buffer.from(data.buffer, data.byteOffset, data.byteLength),
    files = new Map<string, Buffer>(),
    names = new Set<string>();
  let pos = 0;
  while (pos + block <= buf.length) {
    const h = buf.subarray(pos, pos + block);
    if (zero(h)) {
      if (buf.length - pos < 2 * block || !zero(buf.subarray(pos + block)))
        throw new Error("Incomplete or trailing packet records");
      return files;
    }
    if (
      ![0, 48].includes(h[156]) ||
      h.toString("latin1", 257, 263) !== "ustar\0" ||
      !zero(h.subarray(345, 500))
    )
      throw new Error("Unsupported packet entry type or prefix");
    if (readOctal(h, 148, 8) !== checksum(h)) throw new Error("Packet header checksum mismatch");
    const end = h.subarray(0, 100).indexOf(0);
    const name = h.toString("latin1", 0, end < 0 ? 100 : end);
    keyName(names, name);
    if (files.size >= 100000) throw new Error("Too many packet members");
    const length = readOctal(h, 124, 12),
      start = pos + block;
    if (length > buf.length - start) throw new Error("Truncated packet member " + name);
    files.set(name, buf.subarray(start, start + length));
    pos = start + Math.ceil(length / block) * block;
    if (!zero(buf.subarray(start + length, pos))) throw new Error("Invalid packet member padding");
  }
  throw new Error("Missing packet end blocks");
}
