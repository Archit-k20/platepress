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
