import { type Carton, type Product, type Tariff, type Size } from "./model.js";
import { integer } from "../estimating/math.js";
import { fitCarton } from "./pattern.js";

export function parcelDimensions(size: Size, tariff: Tariff) {
  const sides = [size.width, size.depth, size.height].sort((a, b) => b - a);
  const cubic = BigInt(sides[0]) * BigInt(sides[1]) * BigInt(sides[2]);
  const divisor = BigInt(tariff.cubicCmPerKg) * 1_000_000_000n;
  const volumeGrams = integer((cubic + divisor - 1n) / divisor);
  const lengthGirth = sides[0] + 2 * (sides[1] + sides[2]);
  return {
    volumeGrams,
    length: sides[0],
    lengthGirth,
    acceptable: sides[0] <= tariff.maximumSide && lengthGirth <= tariff.maximumLengthGirth,
  };
}
export function parcelCharge(c: Carton, t: Tariff, actualGrams: number) {
  if (
    !Number.isSafeInteger(actualGrams) ||
    actualGrams < c.tareGrams ||
    actualGrams > c.maxGrossGrams
  )
    throw new Error("Gross mass outside carton limits");
  const d = parcelDimensions(c.outside, t);
  const chargeableGrams =
    t.weightStep * Math.ceil(Math.max(d.volumeGrams, actualGrams) / t.weightStep);
  const tier = t.tiers.find((r) => r.throughGrams >= chargeableGrams);
  if (!d.acceptable || !tier) throw new Error("Parcel outside carrier service");
  return {
    ...d,
    actualGrams,
    chargeableGrams,
    freight: tier.price,
    material: c.cost,
    total: tier.price + c.cost,
  };
}
export interface LoadBand {
  carton: string;
  from: number;
  through: number;
  capacity: number;
  freight: number;
  material: number;
  total: number;
}
export function loadBands(p: Product, c: Carton, t: Tariff) {
  const d = parcelDimensions(c.outside, t),
    fit = fitCarton(p, c);
  const bands: LoadBand[] = [];
  let first = 1;
  if (d.acceptable && fit.capacity) {
    for (const tier of t.tiers) {
      const limit = Math.floor(tier.throughGrams / t.weightStep) * t.weightStep;
      if (limit < d.volumeGrams) continue;
      const through = Math.min(fit.capacity, Math.floor((limit - c.tareGrams) / p.grams));
      if (through < first) continue;
      const prior = bands.at(-1);
      if (prior && prior.freight === tier.price) prior.through = through;
      else
        bands.push({
          carton: c.id,
          from: first,
          through,
          capacity: fit.capacity,
          freight: tier.price,
          material: c.cost,
          total: tier.price + c.cost,
        });
      first = through + 1;
      if (first > fit.capacity) break;
    }
  }
  return {
    bands,
    fit,
    reason: !fit.capacity
      ? "physical fit"
      : !d.acceptable
        ? "carrier dimensions"
        : !bands.length
          ? "carrier weight"
          : null,
  };
}
