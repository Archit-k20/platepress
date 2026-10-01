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
