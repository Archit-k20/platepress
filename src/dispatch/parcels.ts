import { z } from "zod";
import { shipment } from "./model.js";
import { loadBands, parcelCharge, type LoadBand } from "./tariff.js";
import { fitCarton } from "./pattern.js";

export interface ParcelLot {
  carton: string;
  copies: number;
  packages: number;
  grossGrams: number;
  chargeableGrams: number;
  freightEach: number;
  materialEach: number;
  total: number;
}
interface Score {
  cost: number;
  boxes: number;
  slots: number;
}
const compare = (a: Score, b: Score) => a.cost - b.cost || a.boxes - b.boxes || a.slots - b.slots;
class Window {
  private q: number[] = [];
  private first = 0;
  add(index: number, scores: Score[]) {
    while (this.q.length > this.first && compare(scores[index], scores[this.q.at(-1)!]) <= 0)
      this.q.pop();
    this.q.push(index);
  }
  head(minimum: number) {
    while (this.first < this.q.length && this.q[this.first] < minimum) this.first++;
    if (this.first > 512 && this.first * 2 >= this.q.length) {
      this.q = this.q.slice(this.first);
      this.first = 0;
    }
    return this.first < this.q.length ? this.q[this.first] : -1;
  }
}
export function planParcels(input: unknown) {
  const s = shipment.parse(input);
  const all = [...s.cartons]
    .sort((a, b) => (a.id < b.id ? -1 : 1))
    .map((c) => ({ carton: c, ...loadBands(s.product, c, s.tariff) }));
  const bands = all.flatMap((a) => a.bands.filter((b) => b.from <= s.copies));
  const constraints = all.map((a) => ({
    carton: a.carton.id,
    physical: a.fit.physical,
    weight: a.fit.byWeight,
    serviceLimit: a.bands.at(-1)?.through ?? 0,
    reason: a.reason,
  }));
  if (!bands.length) throw new Error("No carton can carry a copy within the selected tariff");
  if (s.copies * bands.length > s.maxStates)
    throw new Error("Packing search exceeds maxStates for this quantity and tariff");
  const scores: Score[] = [{ cost: 0, boxes: 0, slots: 0 }];
  const prev = new Int32Array(s.copies + 1),
    choice = new Int32Array(s.copies + 1);
  const windows = bands.map(() => new Window());
  // Each band charges a constant landed amount for an inclusive range of fill
  // quantities. A monotone queue finds the best predecessor in that range.
  for (let n = 1; n <= s.copies; n++) {
    let best: Score = { cost: Infinity, boxes: Infinity, slots: Infinity };
    for (let i = 0; i < bands.length; i++) {
      const b = bands[i],
        win = windows[i],
        enter = n - b.from;
      if (enter >= 0 && Number.isFinite(scores[enter].cost)) win.add(enter, scores);
      const j = win.head(n - b.through);
      if (j < 0) continue;
      const old = scores[j],
        score = { cost: old.cost + b.total, boxes: old.boxes + 1, slots: old.slots + b.capacity };
      if (compare(score, best) < 0) {
        best = score;
        prev[n] = j;
        choice[n] = i;
      }
    }
    scores.push(best);
  }
  if (!Number.isFinite(scores[s.copies].cost))
    throw new Error("Quantity cannot be packed in available load bands");
  const types = new Map(s.cartons.map((c) => [c.id, c]));
  const used = new Map<string, { band: LoadBand; copies: number; packages: number }>();
  for (let n = s.copies; n > 0; n = prev[n]) {
    const b = bands[choice[n]],
      copies = n - prev[n],
      key = JSON.stringify([b.carton, copies]);
    const entry = used.get(key);
    if (entry) entry.packages++;
    else used.set(key, { band: b, copies, packages: 1 });
  }
  const lots: ParcelLot[] = [...used.values()]
    .sort(
      (a, b) =>
        (a.band.carton < b.band.carton ? -1 : a.band.carton > b.band.carton ? 1 : 0) ||
        b.copies - a.copies
    )
    .map((e) => {
      const c = types.get(e.band.carton)!;
      const grossGrams = c.tareGrams + e.copies * s.product.grams,
        charge = parcelCharge(c, s.tariff, grossGrams);
      return {
        carton: c.id,
        copies: e.copies,
        packages: e.packages,
        grossGrams,
        chargeableGrams: charge.chargeableGrams,
        freightEach: charge.freight,
        materialEach: c.cost,
        total: charge.total * e.packages,
      };
    });
  const freight = lots.reduce((n, l) => n + l.packages * l.freightEach, 0),
    material = lots.reduce((n, l) => n + l.packages * l.materialEach, 0);
  return {
    shipment: s.id,
    product: s.product.id,
    tariff: s.tariff.id,
    currency: s.tariff.currency,
    copies: s.copies,
    packages: scores[s.copies].boxes,
    freight,
    material,
    total: freight + material,
    lots,
    constraints,
  };
}
const declaration = z
  .array(
    z.strictObject({
      carton: z.string().min(1),
      copies: z.number().int().min(1).max(100000),
      packages: z.number().int().min(1).max(100000),
    })
  )
  .min(1)
  .max(100000);
export function weighManifest(input: unknown, contents: unknown) {
  const s = shipment.parse(input),
    lots = declaration.parse(contents);
  const types = new Map(s.cartons.map((c) => [c.id, { carton: c, fit: fitCarton(s.product, c) }]));
  let copies = 0,
    packages = 0,
    mass = 0,
    freight = 0,
    material = 0;
  const result = lots.map((l) => {
    const item = types.get(l.carton);
    if (!item) throw new Error("Unknown manifest carton " + l.carton);
    if (l.copies > item.fit.capacity) throw new Error("Manifest carton exceeds physical capacity");
    const gross = item.carton.tareGrams + l.copies * s.product.grams;
    const c = parcelCharge(item.carton, s.tariff, gross);
    copies += l.copies * l.packages;
    packages += l.packages;
    if (copies > s.copies) throw new Error("Manifest contains more copies than ordered");
    mass += l.packages * gross;
    freight += c.freight * l.packages;
    material += c.material * l.packages;
    return {
      ...l,
      grossGrams: gross,
      chargeableGrams: c.chargeableGrams,
      freightEach: c.freight,
      materialEach: c.material,
    };
  });
  return {
    shipment: s.id,
    currency: s.tariff.currency,
    copies,
    missing: s.copies - copies,
    packages,
    massGrams: mass,
    freight,
    material,
    total: material + freight,
    lots: result,
  };
}
