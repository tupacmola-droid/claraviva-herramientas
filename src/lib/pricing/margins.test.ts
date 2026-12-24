import { describe, expect, it } from "vitest";
import { calculateBreakEven, priceFromCost } from "@/lib/pricing/margins";

describe("priceFromCost", () => {
  it("calcula el precio con margen sobre venta", () => {
    const result = priceFromCost({
      costCents: 7_000,
      mode: "margin",
      percent: 30,
      ivaRate: 21,
    });
    expect(result.priceWithoutVatCents).toBe(10_000);
    expect(result.vatCents).toBe(2_100);
    expect(result.priceWithVatCents).toBe(12_100);
    expect(result.profitCents).toBe(3_000);
  });

  it("calcula el precio con markup sobre coste", () => {
    const result = priceFromCost({
      costCents: 10_000,
      mode: "markup",
      percent: 25,
      ivaRate: 10,
    });
    expect(result.priceWithoutVatCents).toBe(12_500);
    expect(result.priceWithVatCents).toBe(13_750);
    expect(result.markupPercent).toBe(25);
  });

  it("rechaza un margen del 100 %", () => {
    expect(() =>
      priceFromCost({
        costCents: 1_000,
        mode: "margin",
        percent: 100,
        ivaRate: 21,
      }),
    ).toThrow(/menor que 100/);
  });
});

describe("calculateBreakEven", () => {
  it("redondea hacia arriba las unidades necesarias", () => {
    const result = calculateBreakEven({
      fixedCostsCents: 100_000,
      pricePerUnitCents: 2_500,
      variableCostPerUnitCents: 1_000,
    });
    expect(result.contributionCents).toBe(1_500);
    expect(result.units).toBe(67);
    expect(result.revenueCents).toBe(167_500);
  });

  it("no calcula unidades si el precio no cubre el coste variable", () => {
    const result = calculateBreakEven({
      fixedCostsCents: 10_000,
      pricePerUnitCents: 800,
      variableCostPerUnitCents: 800,
    });
    expect(result.units).toBeNull();
  });
});
