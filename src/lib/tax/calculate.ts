import { percentOf, roundCents } from "@/lib/money";
import {
  isIrpfRate,
  isIvaRate,
  recargoForIva,
  type IrpfRate,
  type IvaRate,
} from "@/lib/tax/rates";

export type TaxInput = {
  ivaRate: IvaRate;
  irpfRate: IrpfRate;
  applyRecargo: boolean;
};

export type TaxBreakdown = {
  baseCents: number;
  ivaRate: IvaRate;
  irpfRate: IrpfRate;
  recargoRate: number;
  ivaCents: number;
  recargoCents: number;
  irpfCents: number;
  totalCents: number;
};

function assertRates(input: TaxInput): void {
  if (!isIvaRate(input.ivaRate)) {
    throw new Error("Tipo de IVA no válido");
  }
  if (!isIrpfRate(input.irpfRate)) {
    throw new Error("Tipo de IRPF no válido");
  }
}

export function calculateFromBase(
  baseCents: number,
  input: TaxInput,
): TaxBreakdown {
  assertRates(input);
  const base = roundCents(baseCents);
  const recargoRate = input.applyRecargo ? recargoForIva(input.ivaRate) : 0;
  const ivaCents = percentOf(base, input.ivaRate);
  const recargoCents = percentOf(base, recargoRate);
  const irpfCents = percentOf(base, input.irpfRate);
  return {
    baseCents: base,
    ivaRate: input.ivaRate,
    irpfRate: input.irpfRate,
    recargoRate,
    ivaCents,
    recargoCents,
    irpfCents,
    totalCents: base + ivaCents + recargoCents - irpfCents,
  };
}

/**
 * Obtiene la base a partir del total.
 * total = base × (1 + IVA + recargo − IRPF), con redondeo a céntimos.
 * Si hay varios céntimos posibles, elige la base cuyo total recalculado queda más cerca.
 */
export function calculateFromTotal(
  totalCents: number,
  input: TaxInput,
): TaxBreakdown {
  assertRates(input);
  const total = roundCents(totalCents);
  const recargoRate = input.applyRecargo ? recargoForIva(input.ivaRate) : 0;
  const factor =
    1 + input.ivaRate / 100 + recargoRate / 100 - input.irpfRate / 100;
  if (factor <= 0) {
    throw new Error("La combinación de tipos no permite calcular la base");
  }

  const guess = Math.round(total / factor);
  let best = calculateFromBase(guess, input);
  let bestDelta = Math.abs(best.totalCents - total);

  for (let offset = -3; offset <= 3; offset += 1) {
    if (offset === 0) continue;
    const candidate = calculateFromBase(guess + offset, input);
    const delta = Math.abs(candidate.totalCents - total);
    if (delta < bestDelta) {
      best = candidate;
      bestDelta = delta;
    }
  }

  return best;
}
