import { expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { shipment } from "../src/dispatch/model.js";
import {
  flatPattern,
  stackCell,
  packingDiagram,
  planParcels,
  weighManifest,
  buildPallets,
  packageList,
  splitDelivery,
  transitDesk,
} from "../src/dispatch/index.js";
import { loadBands, parcelCharge, parcelDimensions } from "../src/dispatch/tariff.js";
const json = (s: string) =>
  JSON.parse(readFileSync(new URL("../examples/dispatch/" + s + ".json", import.meta.url), "utf8"));
const spec = () => json("shipment"),
  deck = () => json("deck");
const contents = [{ carton: "small", copies: 20, packages: 4 }];
const run = () => buildPallets(spec(), contents, deck());
it("fits mixed orientation rows and resolves every position without overlap", () => {
  const p = flatPattern(100, 100, 60, 40, true, 0);
  expect(p.columns).toBe(3);
  const cells = Array.from({ length: p.columns }, (_, i) => stackCell(p, 60, 40, i));
  for (const [i, b] of cells.entries()) {
    expect(b.x + b.width).toBeLessThanOrEqual(100);
    expect(b.y + b.depth).toBeLessThanOrEqual(100);
    for (const a of cells.slice(0, i))
      expect(
        a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.depth <= b.y || b.y + b.depth <= a.y
      ).toBe(true);
  }
  expect(flatPattern(100, 100, 60, 40, false, 0).columns).toBe(2);
});
it("keeps separators, wall clearance and actual mass in the physical fit", () => {
  const s = spec(),
    c = s.cartons[0];
  const result = packingDiagram(s.product, { ...c, stackSeparator: 1000 }, 11);
  expect(result.fit).toMatchObject({ columns: 2, perColumn: 9, capacity: 18 });
  expect(result.runs.map((r) => r.copiesPerStack)).toEqual([6, 5]);
  expect(() => packingDiagram(s.product, { ...c, maxGrossGrams: 1000 }, 11)).toThrow(/exceed/);
});
it("agrees with exhaustive per-carton dynamic programming across a quantity curve", () => {
  const raw = spec(),
    s = shipment.parse(raw);
  const oracle = [0];
  const options = s.cartons.flatMap((c) =>
    loadBands(s.product, c, s.tariff).bands.flatMap((b) =>
      Array.from({ length: b.through - b.from + 1 }, (_, i) => ({
        copies: i + b.from,
        cost: parcelCharge(c, s.tariff, c.tareGrams + (i + b.from) * s.product.grams).total,
      }))
    )
  );
  for (let n = 1; n <= 85; n++) {
    oracle.push(
      Math.min(...options.filter((o) => o.copies <= n).map((o) => oracle[n - o.copies] + o.cost))
    );
    const result = planParcels({ ...raw, copies: n });
    expect(result.total).toBe(oracle[n]);
    expect(result.lots.reduce((sum, l) => sum + l.packages * l.copies, 0)).toBe(n);
  }
  expect(() => planParcels({ ...raw, maxStates: 1 })).toThrow(/maxStates/);
});
it("charges volumetric mass in whole increments and enforces longest side plus girth", () => {
  const s = shipment.parse(spec()),
    c = s.cartons[1];
  expect(parcelDimensions(c.outside, s.tariff).volumeGrams).toBe(2160);
  expect(parcelCharge(c, s.tariff, c.tareGrams + 160).chargeableGrams).toBe(2500);
  expect(() => parcelCharge(c, { ...s.tariff, maximumLengthGirth: 1000000 }, 500)).toThrow(
    /outside carrier/
  );
  expect(weighManifest(s, [{ carton: "small", copies: 10, packages: 2 }])).toMatchObject({
    copies: 20,
    missing: 60,
    packages: 2,
  });
});
it("honors crush limits when a third layer would otherwise fit", () => {
  const d = deck();
  d.deck = { width: 230000, depth: 180000, height: 100000 };
  d.edgeInset = 0;
  d.constraints[0].maxAboveGrams = 3500;
  const r = buildPallets(spec(), contents, d);
  expect(r.pallets.map((p) => p.packages)).toEqual([2, 2]);
  expect(r.pallets[0].columns[0].above).toBe(3410);
  expect(r.pallets[0].loadedHeight).toBe(341000);
  expect(packageList(r).parcels.map((p) => p.serial)).toEqual([1, 2, 3, 4]);
});
it("splits exact deliveries using whole cartons and detects indivisible demand", () => {
  const r = run(),
    allocation = splitDelivery(r, {
      stops: [
        { id: "north", required: 60 },
        { id: "south", required: 20 },
      ],
    });
  expect(allocation.status).toBe("assigned");
  expect(allocation.stops.map((s) => s.packages)).toEqual([3, 1]);
  expect(
    splitDelivery(r, {
      stops: [
        { id: "north", required: 35 },
        { id: "south", required: 45 },
      ],
    }).status
  ).toBe("infeasible");
  expect(
    splitDelivery(r, {
      stops: [
        { id: "north", required: 60 },
        { id: "south", required: 20 },
      ],
      searchLimit: 1,
    }).status
  ).toBe("limit");
  const tags = allocation.stops.flatMap((s) => s.tags);
  expect(new Set(tags).size).toBe(4);
});
const at = (n: number) => "2026-06-02T08:" + String(n).padStart(2, "0") + ":00Z";
function tour() {
  const r = run(),
    m = packageList(r),
    tags = m.parcels.map((p) => p.tag);
  const head = (n: number) => ({ id: String(n), at: at(n), vehicle: "van" });
  const events = [
    { ...head(1), kind: "load", tags },
    { ...head(2), kind: "seal", seal: "S1" },
    { ...head(3), kind: "depart", seal: "S1" },
    { ...head(4), kind: "arrive", seal: "S1", stop: "store" },
    { ...head(5), kind: "deliver", tags: tags.slice(0, 3), receipt: "signed" },
    { ...head(6), kind: "refuse", tags: tags.slice(3), reason: "carton crushed" },
    { ...head(7), kind: "seal", seal: "S2" },
    { ...head(8), kind: "depart", seal: "S2" },
    { ...head(9), kind: "arrive", seal: "S2", stop: "@depot" },
    { ...head(10), kind: "return", tags: tags.slice(3), condition: "damaged" },
    { ...head(11), kind: "finish" },
  ];
  return {
    r,
    j: {
      fingerprint: m.fingerprint,
      vehicles: [{ id: "van", maxPackages: 10, maxGrams: 100000, itinerary: ["store"] }],
      stops: [{ stop: "store", tags }],
      events,
    },
  };
}
it("accounts for a refused delivery through return to depot and signed proof of delivery", () => {
  const { r, j } = tour();
  expect(transitDesk(r, j, at(6)).copies).toMatchObject({ delivered: 60, refused: 20, damaged: 0 });
  const final = transitDesk(r, { ...j, events: [...j.events, j.events[0]] });
  expect(final.events).toBe(11);
  expect(final.copies).toMatchObject({ delivered: 60, damaged: 20 });
  expect(final.vehicles[0]).toMatchObject({ state: "complete", packages: 0, grams: 0 });
});
it("rejects broken seals, destination mismatch and duplicate scans before progressing a route", () => {
  const { r, j } = tour();
  expect(() =>
    transitDesk(r, { ...j, events: [...j.events.slice(0, 3), { ...j.events[3], seal: "changed" }] })
  ).toThrow(/seal/);
  expect(() =>
    transitDesk(r, { ...j, events: [...j.events.slice(0, 3), { ...j.events[3], stop: "unknown" }] })
  ).toThrow(/itinerary/);
  const tag = j.stops[0].tags[0];
  expect(() => transitDesk(r, { ...j, events: [{ ...j.events[0], tags: [tag, tag] }] })).toThrow(
    /twice/
  );
});
