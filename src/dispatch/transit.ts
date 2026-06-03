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
