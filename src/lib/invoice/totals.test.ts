import { describe, expect, it } from "vitest";
import { calculateInvoiceTotals } from "@/lib/invoice/totals";

describe("calculateInvoiceTotals", () => {
  it("suma líneas, IVA e IRPF", () => {
    const totals = calculateInvoiceTotals(
      [
        {
          description: "Diseño",
          quantity: 2,
          unitPriceCents: 5_000,
          ivaRate: 21,
        },
        {
          description: "Material",
          quantity: 1,
          unitPriceCents: 1_000,
          ivaRate: 10,
        },
      ],
      { irpfRate: 15, applyRecargo: false },
    );

    expect(totals.baseCents).toBe(11_000);
    expect(totals.ivaCents).toBe(2_200);
    expect(totals.irpfCents).toBe(1_650);
    expect(totals.totalCents).toBe(11_550);
    expect(totals.ivaByRate).toEqual([
      { rate: 21, baseCents: 10_000, ivaCents: 2_100 },
      { rate: 10, baseCents: 1_000, ivaCents: 100 },
    ]);
  });

  it("aplica recargo por línea según el IVA", () => {
    const totals = calculateInvoiceTotals(
      [
        {
          description: "Producto",
          quantity: 1,
          unitPriceCents: 10_000,
          ivaRate: 21,
        },
      ],
      { irpfRate: 0, applyRecargo: true },
    );
    expect(totals.recargoCents).toBe(520);
    expect(totals.totalCents).toBe(12_620);
  });
});
