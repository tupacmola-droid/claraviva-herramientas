import { describe, expect, it } from "vitest";
import { formatEur, pricing } from "@/config/pricing";

describe("pricing", () => {
  it("muestra 4,99 € y 39 € con IVA incluido", () => {
    expect(pricing.vatIncluded).toBe(true);
    expect(pricing.monthly.amountCents).toBe(499);
    expect(pricing.yearly.amountCents).toBe(3900);
    expect(formatEur(499)).toMatch(/4,99/);
    expect(formatEur(3900)).toMatch(/39/);
  });
});
