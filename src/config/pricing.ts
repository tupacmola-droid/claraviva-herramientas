/**
 * Precios del plan Pro. Cambia solo este archivo para actualizar importes.
 * Los importes están en céntimos de euro e incluyen IVA.
 */
export const pricing = {
  currency: "EUR",
  vatIncluded: true,
  monthly: {
    id: "pro-monthly",
    name: "Pro mensual",
    amountCents: 499,
    intervalLabel: "al mes",
  },
  yearly: {
    id: "pro-yearly",
    name: "Pro anual",
    amountCents: 3900,
    intervalLabel: "al año",
  },
} as const;

export type BillingInterval = "monthly" | "yearly";

export function formatEur(amountCents: number): string {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: pricing.currency,
    useGrouping: "always",
  }).format(amountCents / 100);
}
