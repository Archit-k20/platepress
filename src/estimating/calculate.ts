import { z } from "zod";
import type { Plan } from "../types.js";
import {
  cardSchema,
  type RateCard,
  type Category,
  type CostLine,
  type MachineRate,
  type MachineTime,
  type PressConsumption,
  type Pass,
} from "./model.js";
import { integer, ratio, sum } from "./math.js";

export function sellingPrice(cost: number, p: RateCard["pricing"]) {
  const retained = 10000 - p.targetMarginBps - p.commissionBps;
  const floor = Math.max(p.minimumNet, ratio(cost, 10000, retained, "ceil"));
  // The quote's discount is rounded in minor units. Rounding up the gross list
  // first guarantees the quoted net, including a whole-increment price list.
  function priceAt(netFloor: number) {
    const raw = ratio(netFloor, 10000, 10000 - p.discountBps, "ceil");
    const list = ratio(Math.ceil(raw / p.roundListTo), p.roundListTo, 1);
    const discount = ratio(list, p.discountBps, 10000);
    const net = list - discount,
      commission = ratio(net, p.commissionBps, 10000);
    const contribution = net - cost - commission;
    return {
      list,
      discount,
      net,
      commission,
      contribution,
      marginBps: net ? Number((BigInt(contribution) * 10000n) / BigInt(net)) : 0,
    };
  }
  const price = priceAt(floor);
  if (!price.net || price.marginBps >= p.targetMarginBps) return price;
  // Commission rounding can consume half a minor unit. Allow for that worst
  // case when a small invoice would otherwise miss its contractual margin.
  const d = BigInt(retained);
  return priceAt(integer((BigInt(cost) * 10000n + 5000n + d - 1n) / d));
}
class EstimateLines {
  readonly charges: CostLine[] = [];
  readonly machineTime: MachineTime[] = [];
  readonly machines: Map<string, MachineRate>;
  constructor(card: RateCard) {
    this.machines = new Map(card.machines.map((m) => [m.id, m]));
  }
  line(
    category: Category,
    stage: string,
    resource: string,
    basis: string,
    units: number,
    amount: number
  ) {
    this.charges.push({ category, stage, resource, basis, units, amount });
  }
  work(stage: string, resource: string, setupMinutes: number, units: number, ratePerHour: number) {
    const m = this.machines.get(resource)!;
    const runMinutes = ratio(units, 60, ratePerHour, "ceil");
    const minutes = ratio(
      Math.ceil(Math.max(setupMinutes + runMinutes, m.minimumMinutes) / m.roundMinutes),
      m.roundMinutes,
      1
    );
    this.machineTime.push({
      stage,
      machine: m.id,
      setupMinutes,
      runMinutes,
      billedMinutes: minutes,
    });
    this.line("machine", stage, m.id, "billed minute", minutes, ratio(minutes, m.hour, 60));
    if (m.operators && m.operatorHour) {
      const manMinutes = ratio(minutes, m.operators, 1);
      this.line(
        "labor",
        stage,
        m.id,
        "operator minute",
        manMinutes,
        ratio(manMinutes, m.operatorHour, 60)
      );
    }
  }
}
function gross(net: number, wasteBps: number) {
  return ratio(net, 10000, 10000 - wasteBps, "ceil");
}
function pressStage(lines: EstimateLines, stage: string, r: Pass, target: number) {
  const running = gross(target, r.spoilageBps);
  const impressions = sum([r.setupSheets, running]);
  lines.work(stage, r.machine, r.setupMinutes, running, r.ratePerHour);
  if (r.clickPerThousand)
    lines.line(
      "consumable",
      stage,
      r.machine,
      "impression",
      impressions,
      ratio(impressions, r.clickPerThousand, 1000)
    );
  if (r.plates)
    lines.line("consumable", stage, r.machine, "plate", r.plates, ratio(r.plates, r.plateEach, 1));
  return impressions;
}
function calculate(plan: Plan, card: RateCard, copies: number) {
  const lines = new EstimateLines(card);
  const finishes: {
    stage: string;
    requiredBooks: number;
    inputBooks: number;
    inputUnits: number;
    lossBooks: number;
  }[] = [];
  let required = copies;
  // Follow material backwards from deliverable books: a spoiled binding consumes
  // every interior form, while damage on a single back pass consumes only that form.
  for (const f of [...card.finishing].reverse()) {
    const requiredUnits = ratio(required, f.unitsPerBook, 1);
    const process = gross(requiredUnits, f.spoilageBps);
    const inputUnits = sum([process, f.setupUnits]);
    const inputBooks = Math.ceil(inputUnits / f.unitsPerBook);
    lines.work("finish/" + f.id, f.machine, f.setupMinutes, process, f.ratePerHour);
    if (f.costPerThousand)
      lines.line(
        "consumable",
        "finish/" + f.id,
        f.id,
        "process unit",
        inputUnits,
        ratio(inputUnits, f.costPerThousand, 1000)
      );
    finishes.push({
      stage: f.id,
      requiredBooks: required,
      inputBooks,
      inputUnits,
      lossBooks: inputBooks - required,
    });
    required = inputBooks;
  }
  const stocks = new Map(card.stocks.map((s) => [s.id, s])),
    usage = new Map<string, number>();
  const forms: PressConsumption[] = [];
  for (const form of plan.sheets) {
    const s = stocks.get(form.stock);
    if (!s) throw new Error("No cost recipe for stock " + form.stock);
    const back = pressStage(lines, form.id + "/back", s.back, required);
    const front = pressStage(lines, form.id + "/front", s.front, back);
    usage.set(s.id, sum([usage.get(s.id) ?? 0, front]));
    forms.push({
      form: form.id,
      stock: s.id,
      required,
      paper: front,
      frontImpressions: front,
      frontWaste: front - back,
      backImpressions: back,
      backWaste: back - required,
    });
  }
  for (const [id, consumed] of usage) {
    const s = stocks.get(id)!;
    if (s.charge === "consumed")
      lines.line(
        "material",
        "paper",
        id,
        "sheet",
        consumed,
        ratio(consumed, s.packCost, s.sheetsPerPack)
      );
    else {
      const packs = Math.ceil(consumed / s.sheetsPerPack);
      lines.line("material", "paper", id, "pack", packs, ratio(packs, s.packCost, 1));
    }
  }
  for (const service of card.services) {
    const bases = {
      job: 1,
      copy: copies,
      signature: plan.signatures.length,
      form: plan.sheets.length,
      "finished-batch": Math.ceil(copies / service.batchSize),
    };
    const units = bases[service.basis];
    lines.line(
      "external",
      "service/" + service.id,
      service.id,
      service.basis,
      units,
      Math.max(service.minimum, ratio(units, service.unitNet, 1))
    );
  }
  const overheadBase = sum(
    lines.charges
      .filter((l) => l.category !== "overhead" && card.overheadOn.includes(l.category))
      .map((l) => l.amount)
  );
  if (card.overheadBps)
    lines.line(
      "overhead",
      "shop",
      card.id,
      "minor currency unit",
      overheadBase,
      ratio(overheadBase, card.overheadBps, 10000)
    );
  const totals: Record<Category, number> = {
    material: 0,
    machine: 0,
    labor: 0,
    consumable: 0,
    external: 0,
    overhead: 0,
  };
  for (const l of lines.charges) totals[l.category] = sum([totals[l.category], l.amount]);
  const cost = sum(Object.values(totals));
  return {
    job: plan.jobId,
    fingerprint: plan.fingerprint,
    card: card.id,
    currency: card.currency,
    copies,
    forms,
    finishing: finishes.reverse(),
    charges: lines.charges,
    machineTime: lines.machineTime,
    totals,
    cost,
    price: sellingPrice(cost, card.pricing),
  };
}
export type CostEstimate = ReturnType<typeof calculate>;
const copyCount = z.number().int().min(1).max(1_000_000);
export function estimateCost(plan: Plan, card: unknown, copies: number): CostEstimate {
  return calculate(plan, cardSchema.parse(card), copyCount.parse(copies));
}
export function quantityBreaks(plan: Plan, input: unknown, quantities: unknown) {
  const card = cardSchema.parse(input);
  const counts = z
    .array(copyCount)
    .min(1)
    .max(256)
    .parse(quantities)
    .sort((a, b) => a - b);
  if (new Set(counts).size !== counts.length) throw new Error("Repeated quote quantity");
  let prior: { copies: number; net: number; cost: number } | null = null;
  return counts.map((copies) => {
    const quote = calculate(plan, card, copies);
    const row = {
      copies,
      cost: quote.cost,
      net: quote.price.net,
      unitMilliMinor: ratio(quote.price.net, 1000, copies),
      additionalCopies: copies - (prior?.copies ?? 0),
      additionalCost: quote.cost - (prior?.cost ?? 0),
      additionalNet: quote.price.net - (prior?.net ?? 0),
      marginBps: quote.price.marginBps,
    };
    prior = { copies, cost: quote.cost, net: quote.price.net };
    return row;
  });
}
