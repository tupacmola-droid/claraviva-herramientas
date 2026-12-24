import { percentOf, roundCents } from "@/lib/money";
import {
  isIrpfRate,
  isIvaRate,
  recargoForIva,
  type IrpfRate,
  type IvaRate,
} from "@/lib/tax/rates";

export type InvoiceLineInput = {
  description: string;
  quantity: number;
  unitPriceCents: number;
  ivaRate: IvaRate;
};

export type InvoiceLineTotal = InvoiceLineInput & {
  baseCents: number;
  ivaCents: number;
  recargoRate: number;
  recargoCents: number;
};

export type InvoiceTotals = {
  lines: InvoiceLineTotal[];
  baseCents: number;
  ivaCents: number;
  recargoCents: number;
  irpfRate: IrpfRate;
  irpfCents: number;
  totalCents: number;
  ivaByRate: Array<{ rate: IvaRate; baseCents: number; ivaCents: number }>;
};

export function lineBaseCents(quantity: number, unitPriceCents: number): number {
  return roundCents(quantity * unitPriceCents);
}

export function calculateInvoiceTotals(
  lines: InvoiceLineInput[],
  options: { irpfRate: IrpfRate; applyRecargo: boolean },
): InvoiceTotals {
  if (!isIrpfRate(options.irpfRate)) {
    throw new Error("Tipo de IRPF no válido");
  }

  const computed: InvoiceLineTotal[] = lines.map((line) => {
    if (!isIvaRate(line.ivaRate)) {
      throw new Error("Tipo de IVA no válido");
    }
    if (!Number.isFinite(line.quantity) || line.quantity < 0) {
      throw new Error("Cantidad no válida");
    }
    const baseCents = lineBaseCents(line.quantity, line.unitPriceCents);
    const recargoRate = options.applyRecargo ? recargoForIva(line.ivaRate) : 0;
    return {
      ...line,
      baseCents,
      ivaCents: percentOf(baseCents, line.ivaRate),
      recargoRate,
      recargoCents: percentOf(baseCents, recargoRate),
    };
  });

  const baseCents = computed.reduce((sum, line) => sum + line.baseCents, 0);
  const ivaCents = computed.reduce((sum, line) => sum + line.ivaCents, 0);
  const recargoCents = computed.reduce((sum, line) => sum + line.recargoCents, 0);
  const irpfCents = percentOf(baseCents, options.irpfRate);

  const rates = new Map<IvaRate, { baseCents: number; ivaCents: number }>();
  for (const line of computed) {
    const current = rates.get(line.ivaRate) ?? { baseCents: 0, ivaCents: 0 };
    current.baseCents += line.baseCents;
    current.ivaCents += line.ivaCents;
    rates.set(line.ivaRate, current);
  }

  return {
    lines: computed,
    baseCents,
    ivaCents,
    recargoCents,
    irpfRate: options.irpfRate,
    irpfCents,
    totalCents: baseCents + ivaCents + recargoCents - irpfCents,
    ivaByRate: [...rates.entries()]
      .sort((a, b) => b[0] - a[0])
      .map(([rate, value]) => ({ rate, ...value })),
  };
}
