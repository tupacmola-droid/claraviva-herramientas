import { describe, expect, it } from "vitest";
import { calculateFromBase, calculateFromTotal } from "@/lib/tax/calculate";
import { recargoForIva } from "@/lib/tax/rates";

describe("calculateFromBase", () => {
  it("aplica IVA general del 21 % y retención del 15 %", () => {
    const result = calculateFromBase(100_000, {
      ivaRate: 21,
      irpfRate: 15,
      applyRecargo: false,
    });
    expect(result.ivaCents).toBe(21_000);
    expect(result.irpfCents).toBe(15_000);
    expect(result.recargoCents).toBe(0);
    expect(result.totalCents).toBe(106_000);
  });

  it("aplica retención reducida del 7 %", () => {
    const result = calculateFromBase(100_000, {
      ivaRate: 21,
      irpfRate: 7,
      applyRecargo: false,
    });
    expect(result.irpfCents).toBe(7_000);
    expect(result.totalCents).toBe(114_000);
  });

  it("añade recargo de equivalencia del 5,2 % con IVA del 21 %", () => {
    const result = calculateFromBase(100_000, {
      ivaRate: 21,
      irpfRate: 0,
      applyRecargo: true,
    });
    expect(result.recargoRate).toBe(5.2);
    expect(result.recargoCents).toBe(5_200);
    expect(result.totalCents).toBe(126_200);
  });

  it("usa los recargos vigentes para 10 % y 4 %", () => {
    expect(recargoForIva(10)).toBe(1.4);
    expect(recargoForIva(4)).toBe(0.5);
    expect(recargoForIva(0)).toBe(0);
  });

  it("redondea el IVA a céntimos", () => {
    const result = calculateFromBase(1_001, {
      ivaRate: 21,
      irpfRate: 0,
      applyRecargo: false,
    });
    expect(result.ivaCents).toBe(210);
    expect(result.totalCents).toBe(1_211);
  });
});

describe("calculateFromTotal", () => {
  it("recupera la base desde el total con IVA e IRPF", () => {
    const result = calculateFromTotal(106_000, {
      ivaRate: 21,
      irpfRate: 15,
      applyRecargo: false,
    });
    expect(result.baseCents).toBe(100_000);
    expect(result.totalCents).toBe(106_000);
  });

  it("recupera la base con recargo de equivalencia", () => {
    const forward = calculateFromBase(80_000, {
      ivaRate: 10,
      irpfRate: 0,
      applyRecargo: true,
    });
    const reverse = calculateFromTotal(forward.totalCents, {
      ivaRate: 10,
      irpfRate: 0,
      applyRecargo: true,
    });
    expect(reverse.baseCents).toBe(80_000);
    expect(reverse.totalCents).toBe(forward.totalCents);
  });
});
