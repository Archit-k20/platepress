import { z } from "zod";
import { instant, stockroomId } from "../inventory/schema.js";
import { packageList, type PalletRun, type TaggedParcel } from "./routing.js";

const identities = z.array(z.string().min(1)).min(1).max(100000);
const head = { id: stockroomId, at: instant, vehicle: stockroomId };
const events = z.discriminatedUnion("kind", [
  z.strictObject({ ...head, kind: z.literal("load"), tags: identities }),
  z.strictObject({ ...head, kind: z.literal("unload"), tags: identities }),
  z.strictObject({ ...head, kind: z.literal("seal"), seal: stockroomId }),
  z.strictObject({ ...head, kind: z.literal("depart"), seal: stockroomId }),
  z.strictObject({ ...head, kind: z.literal("finish") }),
  z.strictObject({ ...head, kind: z.literal("arrive"), stop: stockroomId, seal: stockroomId }),
  z.strictObject({ ...head, kind: z.literal("deliver"), tags: identities, receipt: stockroomId }),
  z.strictObject({
    ...head,
    kind: z.literal("refuse"),
    tags: identities,
    reason: z.string().min(1),
  }),
  z.strictObject({
    ...head,
    kind: z.literal("return"),
    tags: identities,
    condition: z.enum(["saleable", "damaged"]),
  }),
]);
const board = z.strictObject({
  fingerprint: z.string(),
  stops: z
    .array(z.strictObject({ stop: stockroomId, tags: identities }))
    .min(1)
    .max(256),
  vehicles: z
    .array(
      z.strictObject({
        id: stockroomId,
        maxGrams: z.number().int().positive(),
        maxPackages: z.number().int().positive(),
        itinerary: z.array(stockroomId).min(1).max(256),
      })
    )
    .min(1)
    .max(256),
  events: z.array(events).max(100_000),
});
type ParcelState = "dock" | "loaded" | "delivered" | "refused" | "damaged";
type VehicleState = "loading" | "sealed" | "transit" | "at-stop" | "returned" | "complete";
interface DispatchParcel extends TaggedParcel {
  destination: string;
  state: ParcelState;
  vehicle: string | null;
  receipt: string | null;
}
interface Vehicle {
  id: string;
  state: VehicleState;
  itinerary: string[];
  stopIndex: number;
  seal: string | null;
  maxGrams: number;
  maxPackages: number;
  grams: number;
  tags: Set<string>;
}
export function transitDesk(run: PalletRun, input: unknown, asOf?: string) {
  const b = board.parse(input),
    m = packageList(run);
  if (asOf) instant.parse(asOf);
  if (b.fingerprint !== m.fingerprint) throw new Error("Dispatch manifest fingerprint mismatch");
  const dests = new Map<string, string>(),
    known = new Set<string>();
  for (const s of b.stops) {
    if (known.has(s.stop) || s.stop === "@depot")
      throw new Error("Repeated or reserved dispatch stop " + s.stop);
    known.add(s.stop);
    for (const t of s.tags) {
      if (dests.has(t)) throw new Error("Carton assigned to two delivery stops");
      dests.set(t, s.stop);
    }
  }
  const parcels = new Map<string, DispatchParcel>();
  for (const p of m.parcels) {
    const dest = dests.get(p.tag);
    if (!dest) throw new Error("Missing delivery destination for " + p.tag);
    parcels.set(p.tag, { ...p, destination: dest, state: "dock", vehicle: null, receipt: null });
  }
  if (parcels.size !== dests.size) throw new Error("Stop includes unknown carton tag");
  const vehicles = new Map<string, Vehicle>();
  for (const v of b.vehicles) {
    if (
      vehicles.has(v.id) ||
      new Set(v.itinerary).size !== v.itinerary.length ||
      v.itinerary.some((s) => !known.has(s))
    )
      throw new Error("Invalid vehicle or itinerary " + v.id);
    vehicles.set(v.id, {
      ...v,
      state: "loading",
      stopIndex: -1,
      seal: null,
      grams: 0,
      tags: new Set(),
    });
  }
  const seen = new Map<string, string>(),
    seals = new Set<string>(),
    receipts = new Set<string>();
  let clock = "";
  for (const e of b.events) {
    if (asOf && e.at > asOf) continue;
    const value = JSON.stringify(e);
    if (seen.get(e.id) === value) continue;
    if (seen.has(e.id) || e.at < clock)
      throw new Error("Conflicting or out-of-order dispatch event " + e.id);
    clock = e.at;
    seen.set(e.id, value);
    const v = vehicles.get(e.vehicle);
    if (!v) throw new Error("Unknown vehicle " + e.vehicle);
    if (e.kind === "finish") {
      if ((v.state !== "at-stop" && v.state !== "returned") || v.tags.size)
        throw new Error("Finish requires an empty vehicle after delivery");
      v.state = "complete";
      continue;
    }
    if (e.kind === "seal") {
      if (v.state !== "loading" && v.state !== "at-stop")
        throw new Error("Vehicle is not open for sealing");
      if (seals.has(e.seal) || !v.tags.size) throw new Error("Repeated seal or empty vehicle");
      if (v.state === "at-stop") {
        for (const t of v.tags) {
          const p = parcels.get(t)!;
          if (p.state === "loaded" && p.destination === v.itinerary[v.stopIndex])
            throw new Error("Stop still has unprocessed cartons");
        }
      }
      seals.add(e.seal);
      v.seal = e.seal;
      v.state = "sealed";
      continue;
    }
    if (e.kind === "depart") {
      if (v.state !== "sealed" || v.seal !== e.seal)
        throw new Error("Departure requires verified current seal");
      v.state = "transit";
      continue;
    }
    if (e.kind === "arrive") {
      if (v.state !== "transit" || v.seal !== e.seal)
        throw new Error("Arrival seal mismatch or vehicle not in transit");
      const next = v.itinerary[v.stopIndex + 1];
      if (e.stop !== (next ?? "@depot")) throw new Error("Arrival does not follow itinerary");
      v.stopIndex++;
      v.state = next ? "at-stop" : "returned";
      v.seal = null;
      continue;
    }
    if (new Set(e.tags).size !== e.tags.length)
      throw new Error("Carton scanned twice in one event");
    if (e.kind === "deliver") {
      if (receipts.has(e.receipt)) throw new Error("Delivery receipt already used");
      receipts.add(e.receipt);
    }
    for (const t of e.tags) {
      const p = parcels.get(t);
      if (!p) throw new Error("Unknown scanned carton " + t);
      if (e.kind === "load") {
        if (v.state !== "loading" || p.state !== "dock" || !v.itinerary.includes(p.destination))
          throw new Error("Carton cannot load on this route");
        if (v.tags.size >= v.maxPackages || v.grams + p.grams > v.maxGrams)
          throw new Error("Vehicle load limit exceeded");
        p.state = "loaded";
        p.vehicle = v.id;
        v.tags.add(t);
        v.grams += p.grams;
        continue;
      }
      if (p.vehicle !== v.id || !v.tags.has(t))
        throw new Error("Carton is absent from vehicle " + v.id);
      if (e.kind === "unload") {
        if (v.state !== "loading") throw new Error("Cannot unload sealed route at dock");
        p.state = "dock";
      } else if (e.kind === "return") {
        if (v.state !== "returned" || p.state !== "refused")
          throw new Error("Only refused stock can return at depot");
        p.state = e.condition === "saleable" ? "dock" : "damaged";
      } else {
        if (
          v.state !== "at-stop" ||
          p.destination !== v.itinerary[v.stopIndex] ||
          p.state !== "loaded"
        )
          throw new Error("Carton does not match active delivery stop");
        if (e.kind === "refuse") {
          p.state = "refused";
          continue;
        }
        p.state = "delivered";
        p.receipt = e.receipt;
      }
      v.tags.delete(t);
      v.grams -= p.grams;
      p.vehicle = null;
    }
  }
  const states: Record<ParcelState, number> = {
    dock: 0,
    loaded: 0,
    delivered: 0,
    refused: 0,
    damaged: 0,
  };
  for (const p of parcels.values()) states[p.state] += p.copies;
  return {
    shipment: run.shipment,
    fingerprint: m.fingerprint,
    asOf: asOf ?? (clock || null),
    events: seen.size,
    copies: states,
    complete: states.delivered === run.copies,
    vehicles: [...vehicles.values()].map((v) => ({
      id: v.id,
      state: v.state,
      stop: v.itinerary[v.stopIndex] ?? null,
      seal: v.seal,
      packages: v.tags.size,
      grams: v.grams,
    })),
    parcels: [...parcels.values()],
  };
}
