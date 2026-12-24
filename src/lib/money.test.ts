import { describe, expect, it } from "vitest";
import { formatMoney } from "@/lib/money";

describe("formatMoney", () => {
  it("usa separador de miles en importes de cuatro cifras", () => {
    expect(formatMoney(100_000)).toMatch(/1\.000,00/);
    expect(formatMoney(106_000)).toMatch(/1\.060,00/);
  });
});
