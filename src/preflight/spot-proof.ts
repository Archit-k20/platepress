import { PDFArray, PDFDict, PDFDocument, PDFName, type PDFObject } from "pdf-lib";
import { z } from "zod";
import { asDict, asName, asNumber, dictAt, elements, entry, nameAt, resource } from "./objects.js";
import { describeColor } from "./resources.js";
import { compileTintFunction, type TintFunction } from "./tint-function.js";
const config = z.strictObject({
  pages: z.array(z.number().int().positive()).min(1).optional(),
  ramp: z.array(z.number().min(0).max(1)).min(1).max(33).default([0, 0.25, 0.5, 0.75, 1]),
  recipes: z
    .array(
      z.strictObject({
        name: z.string().trim().min(1),
        inks: z.record(z.string(), z.number().min(0).max(1)),
      })
    )
    .max(1024)
    .default([]),
  comparisonTolerance: z
    .number()
    .min(0)
    .max(1)
    .default(1 / 255),
});
export type SpotProofOptions = z.input<typeof config>;
interface Sample {
  source: "ramp" | "recipe";
  name: string;
  values: number[];
  alternate: number[];
  coverage: number | null;
}
interface Definition {
  id: number;
  family: string;
  inks: string[];
  alternate: string;
  channels: number | null;
  type: number | null;
  subtype: string | null;
  locations: { page: number; path: string }[];
  samples: Sample[];
  issue: string | null;
  printingOrder: string[];
  solidities: { ink: string; value: number | null }[];
  dotGain: string[];
}
function unalias(obj: PDFObject | undefined, res: PDFDict) {
  const seen = new Set<PDFObject>();
  while (obj instanceof PDFName) {
    const found = resource(res, "ColorSpace", obj.decodeText());
    if (!found) return obj;
    if (seen.has(obj)) throw new Error("Cycle in PDF color-space aliases");
    seen.add(obj);
    obj = found;
  }
  return obj;
}
export async function proofSpotColors(bytes: Uint8Array, input: unknown = {}) {
  const options = config.parse(input);
  if (bytes.length > 256 * 1024 * 1024)
    throw new Error("Spot proof exceeds supported document size");
  const pdf = await PDFDocument.load(bytes, { updateMetadata: false }),
    definitions: Definition[] = [],
    warnings: string[] = [];
  const byDefinition = new WeakMap<PDFObject, Map<PDFDict, Definition>>(),
    seenPages = new Set<number>();
  const pages = options.pages ?? pdf.getPages().map((_, i) => i + 1);
  const ramp = [...new Set(options.ramp)].sort((a, b) => a - b);
  const compiled = new WeakMap<PDFObject, TintFunction>();
  let resourcesVisited = 0,
    sampleCount = 0;
  const matchedRecipes = new Set<string>();
  if (new Set(options.recipes.map((r) => r.name)).size !== options.recipes.length)
    throw new Error("Duplicate spot recipe names");
  function makeDefinition(obj: PDFArray, res: PDFDict, page: number, path: string) {
    let byResource = byDefinition.get(obj);
    if (!byResource) byDefinition.set(obj, (byResource = new Map()));
    const prior = byResource.get(res);
    if (prior) {
      prior.locations.push({ page, path });
      return;
    }
    const list = elements(obj),
      color = describeColor(obj, res),
      alt = describeColor(list[2], res);
    const attributes = asDict(list[4]),
      hints = dictAt(attributes, "MixingHints"),
      solidities = dictAt(hints, "Solidities"),
      dotGain = dictAt(hints, "DotGain");
    const record: Definition = {
      id: definitions.length + 1,
      family: color.family,
      inks: color.colorants,
      alternate: alt.family,
      channels: alt.channels,
      type: null,
      subtype: nameAt(attributes, "Subtype") ?? null,
      locations: [{ page, path }],
      samples: [],
      issue: null,
      printingOrder: elements(entry(hints, "PrintingOrder")).map((v) => asName(v) ?? "Unknown"),
      solidities:
        solidities
          ?.keys()
          .map((k) => ({ ink: k.decodeText(), value: asNumber(solidities.lookup(k)) ?? null })) ??
        [],
      dotGain: dotGain?.keys().map((k) => k.decodeText()) ?? [],
    };
    byResource.set(res, record);
    definitions.push(record);
    try {
      const object = list[3];
      if (!object) throw new Error("Tint transform missing");
      let fn = compiled.get(object);
      if (!fn) {
        fn = compileTintFunction(object);
        compiled.set(object, fn);
      }
      record.type = fn.type;
      if (
        fn.inputs !== record.inks.length ||
        (record.channels !== null && fn.outputs !== record.channels)
      )
        throw new Error("Tint function dimensions differ from ink or alternate space");
      const evaluate = (source: Sample["source"], name: string, values: number[]) => {
        if (++sampleCount > 250000) throw new Error("Spot proof exceeds configured sample budget");
        const alternate = fn!.evaluate(values);
        const coverage =
          record.alternate === "DeviceCMYK"
            ? 100 * alternate.reduce((s, x) => s + Math.max(0, Math.min(1, x)), 0)
            : null;
        record.samples.push({ source, name, values, alternate, coverage });
      };
      for (const [index, ink] of record.inks.entries()) {
        if (ink === "None") continue;
        for (const tone of ramp)
          evaluate(
