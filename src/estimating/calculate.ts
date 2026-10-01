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
