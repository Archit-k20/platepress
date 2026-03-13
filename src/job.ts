import { z } from "zod";

const id = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/);
const count = (max: number) => z.number().int().min(1).max(max);
const natural = (max: number) => z.number().int().min(0).max(max);
const microns = count(5_000_000);
const source = z.strictObject({
  id,
  file: z.string().min(1).max(1024),
  pages: count(100_000),
  sha256: z.string().regex(/^[a-f0-9]{64}$/),
});
const stock = z.strictObject({
  id,
  width: microns,
  height: microns,
  maxSheets: count(64),
  creepPerSheet: natural(10_000).default(0),
});
const range = z.strictObject({ first: count(100_000), last: count(100_000) });
const section = z.strictObject({
  id,
  source: id,
  stock: id,
  ranges: z.array(range).min(1).max(10_000),
  start: z.enum(["flow", "recto", "verso"]).default("flow"),
  newSignature: z.boolean().default(false),
  keepTogether: z.boolean().default(false),
});
const jobSchema = z.strictObject({
  version: z.literal(1),
  id,
  trim: z.strictObject({ width: microns, height: microns }),
  binding: z.enum(["left", "right"]).default("left"),
  back: z.enum(["upright", "rotate-180"]).default("upright"),
  distribution: z.enum(["fill", "balance"]).default("balance"),
  fit: z.enum(["exact", "contain", "cover"]).default("exact"),
  stocks: z.array(stock).min(1).max(128),
  sources: z.array(source).min(1).max(2048),
  sections: z.array(section).min(1).max(10_000),
});
export type Job = z.infer<typeof jobSchema>;
export type Stock = Job["stocks"][number];
export type Source = Job["sources"][number];
export type Section = Job["sections"][number];

function indexById<T extends { id: string }>(items: T[], kind: string) {
  const index = new Map<string, T>();
  for (const item of items) {
    if (index.has(item.id)) throw new Error("Duplicate " + kind + " ID: " + item.id);
    index.set(item.id, item);
  }
  return index;
}

export function parseJob(input: unknown): Job {
  const result = jobSchema.safeParse(input);
  if (!result.success) {
    const issue = result.error.issues[0];
    throw new Error("Invalid job at " + issue.path.join(".") + ": " + issue.message);
  }
  const job = result.data;
  const stocks = indexById(job.stocks, "stock");
  const sources = indexById(job.sources, "source");
  indexById(job.sections, "section");
  for (const stock of stocks.values()) {
    if (2 * job.trim.width > stock.width || job.trim.height > stock.height) {
      throw new Error("Two trim panels do not fit stock " + stock.id);
    }
  }
  let pagePlacements = 0;
  for (const section of job.sections) {
    const source = sources.get(section.source);
    if (!source) throw new Error("Unknown source in " + section.id + ": " + section.source);
    if (!stocks.has(section.stock))
      throw new Error("Unknown stock in " + section.id + ": " + section.stock);
    for (const range of section.ranges) {
      if (Math.max(range.first, range.last) > source.pages) {
        throw new Error("Range exceeds page count in section " + section.id);
      }
      pagePlacements += Math.abs(range.last - range.first) + 1;
    }
  }
  if (pagePlacements > 100_000) throw new Error("Job exceeds 100000 source page placements");
  return job;
}
