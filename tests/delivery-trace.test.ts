import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { planJob } from "../src/plan.js";
import { deliveryReconciliation } from "../src/trace/delivery.js";
import { buildPallets, packageList } from "../src/dispatch/index.js";
const json = (name: string) =>
  JSON.parse(readFileSync(new URL("../examples/" + name, import.meta.url), "utf8"));
function delivery() {
  const plan = planJob(json("fold-check/job.json")),
    stock = json("trace/ledger.json"),
    journal = json("trace/traveler.json");
  journal.events.pop();
  const shipment = { ...json("dispatch/shipment.json"), copies: 10 },
    deck = json("dispatch/deck.json");
  const contents = [{ carton: "small", copies: 10, packages: 1 }];
  const load = packageList(buildPallets(shipment, contents, deck)),
    tag = load.parcels[0].tag;
  journal.events.at(-1).tag = tag;
  const tags = [tag],
    vehicle = "truck",
    at = "2026-02-20T09:00:00Z";
  const route = {
    fingerprint: load.fingerprint,
    stops: [{ stop: "store", tags }],
    vehicles: [{ id: vehicle, maxGrams: 5000, maxPackages: 10, itinerary: ["store"] }],
    events: [
      { id: "load", kind: "load", tags, vehicle, at },
      { id: "seal", kind: "seal", seal: "s", vehicle, at },
      { id: "depart", kind: "depart", seal: "s", vehicle, at },
      { id: "arrive", kind: "arrive", stop: "store", seal: "s", vehicle, at },
      { id: "pod", kind: "deliver", receipt: "signed-01", tags, vehicle, at },
    ],
  };
  const spec = {
    order: journal.order,
    fingerprint: plan.fingerprint,
    asOf: at,
    shipment,
