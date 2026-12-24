import { percentOf, roundCents } from "@/lib/money";
import { isIvaRate, type IvaRate } from "@/lib/tax/rates";

export type MarginMode = "margin" | "markup";

export type PriceFromCostInput = {
  costCents: number;
  mode: MarginMode;
  percent: number;
  ivaRate: IvaRate;
};

export type PriceFromCostResult = {
  costCents: number;
  priceWithoutVatCents: number;
  vatCents: number;
  priceWithVatCents: number;
  profitCents: number;
  marginPercent: number;
  markupPercent: number;
};

export function priceFromCost(input: PriceFromCostInput): PriceFromCostResult {
  if (!isIvaRate(input.ivaRate)) {
    throw new Error("Tipo de IVA no válido");
  }
  if (!Number.isFinite(input.costCents) || input.costCents < 0) {
    throw new Error("El coste no es válido");
  }
  if (!Number.isFinite(input.percent) || input.percent < 0) {
    throw new Error("El porcentaje no es válido");
  }

  const costCents = roundCents(input.costCents);
  let priceWithoutVatCents: number;

  if (input.mode === "markup") {
    priceWithoutVatCents = roundCents(costCents * (1 + input.percent / 100));
  } else {
    if (input.percent >= 100) {
      throw new Error("El margen sobre venta debe ser menor que 100 %");
    }
    priceWithoutVatCents = roundCents(costCents / (1 - input.percent / 100));
  }

  const vatCents = percentOf(priceWithoutVatCents, input.ivaRate);
  const profitCents = priceWithoutVatCents - costCents;
  const marginPercent =
    priceWithoutVatCents === 0 ? 0 : (profitCents / priceWithoutVatCents) * 100;
  const markupPercent = costCents === 0 ? 0 : (profitCents / costCents) * 100;

  return {
    costCents,
    priceWithoutVatCents,
    vatCents,
    priceWithVatCents: priceWithoutVatCents + vatCents,
    profitCents,
    marginPercent,
    markupPercent,
  };
}

export type BreakEvenInput = {
  fixedCostsCents: number;
  pricePerUnitCents: number;
  variableCostPerUnitCents: number;
};

export type BreakEvenResult = {
  contributionCents: number;
  units: number | null;
  revenueCents: number | null;
};

export function calculateBreakEven(input: BreakEvenInput): BreakEvenResult {
  const contributionCents =
    roundCents(input.pricePerUnitCents) -
    roundCents(input.variableCostPerUnitCents);
  if (contributionCents <= 0) {
    return { contributionCents, units: null, revenueCents: null };
  }
  const units = Math.ceil(roundCents(input.fixedCostsCents) / contributionCents);
  return {
    contributionCents,
    units,
    revenueCents: units * roundCents(input.pricePerUnitCents),
  };
}
