/**
 * Tipos vigentes en territorio común (España peninsular e Illes Balears).
 * Fuentes: Agencia Tributaria, tipos de IVA 2026 y recargo de equivalencia;
 * art. 95 y 101 del Reglamento del IRPF para retenciones de actividades profesionales.
 * Canarias (IGIC), Ceuta y Melilla (IPSI) usan otros impuestos.
 */
export const IVA_RATES = [21, 10, 4, 0] as const;
export type IvaRate = (typeof IVA_RATES)[number];

export const IRPF_RATES = [15, 7, 0] as const;
export type IrpfRate = (typeof IRPF_RATES)[number];

/** Recargo de equivalencia asociado a cada tipo de IVA. El 0 % no lleva recargo. */
export const RECARGO_BY_IVA: Record<IvaRate, number> = {
  21: 5.2,
  10: 1.4,
  4: 0.5,
  0: 0,
};

export const TAX_YEAR_LABEL = "2026";

export const IVA_RATE_HELP: Record<IvaRate, string> = {
  21: "Tipo general",
  10: "Tipo reducido",
  4: "Tipo superreducido",
  0: "Tipo cero u operación sin IVA repercutido",
};

export const IRPF_RATE_HELP: Record<IrpfRate, string> = {
  15: "Retención general de actividades profesionales",
  7: "Nuevos profesionales: año de inicio y los dos siguientes",
  0: "Sin retención (por ejemplo, factura a un particular)",
};

export function isIvaRate(value: number): value is IvaRate {
  return (IVA_RATES as readonly number[]).includes(value);
}

export function isIrpfRate(value: number): value is IrpfRate {
  return (IRPF_RATES as readonly number[]).includes(value);
}

export function recargoForIva(ivaRate: IvaRate): number {
  return RECARGO_BY_IVA[ivaRate];
}
