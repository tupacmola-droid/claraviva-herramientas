import { describe, expect, it } from "vitest";
import { formatEur, gumroad, pricing } from "@/config/pricing";

describe("pricing", () => {
  it("muestra 4,99 € y 39 € con IVA incluido", () => {
    expect(pricing.vatIncluded).toBe(true);
    expect(pricing.monthly.amountCents).toBe(499);
    expect(pricing.yearly.amountCents).toBe(3900);
    expect(formatEur(499)).toMatch(/4,99/);
    expect(formatEur(3900)).toMatch(/39/);
  });

  it("guarda el checkout público de Gumroad", () => {
    expect(gumroad.productId).toBe("Tuz_uZakA7r_FA89Mm92Bw==");
    expect(gumroad.checkoutMonthly).toBe(
      "https://grokbotter44.gumroad.com/l/mlxkqi?monthly=true&wanted=true",
    );
    expect(gumroad.checkoutYearly).toBe(
      "https://grokbotter44.gumroad.com/l/mlxkqi?yearly=true&wanted=true",
    );
  });
});
