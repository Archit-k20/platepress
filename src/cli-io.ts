import { randomUUID } from "node:crypto";
import { readFile, open, link, unlink, realpath } from "node:fs/promises";
import { basename, dirname, join, isAbsolute, relative, resolve, sep } from "node:path";

export async function readSource(root: string, name: string) {
  if (isAbsolute(name)) throw new Error("Expected a relative source path: " + name);
  const path = await realpath(resolve(root, name));
  const rel = relative(root, path);
  if (rel === ".." || rel.startsWith(".." + sep) || isAbsolute(rel)) {
    throw new Error("Source is outside job directory: " + name);
  }
  return readFile(path);
}

export async function readJson(file: string): Promise<unknown> {
  try {
    return JSON.parse((await readFile(file, "utf8")).replace(/^\uFEFF/, ""));
  } catch (error) {
    throw new Error("Reading " + file + ": " + (error as Error).message);
  }
}

export function report(value: unknown) {
  process.stdout.write(JSON.stringify(value, null, 2) + "\n");
