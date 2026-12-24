/**
 * Precios y datos públicos de Gumroad. Cambia este archivo para actualizar
 * importes o el producto. Las variables de entorno, si existen, tienen prioridad.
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

/** Valores públicos del producto de membresía en Gumroad. No son secretos. */
export const gumroad = {
  productName: "ClaraViva Herramientas Pro",
  productUrl: "https://grokbotter44.gumroad.com/l/mlxkqi",
  permalink: "mlxkqi",
  productId: "Tuz_uZakA7r_FA89Mm92Bw==",
  checkoutMonthly:
    "https://grokbotter44.gumroad.com/l/mlxkqi?monthly=true&wanted=true",
  checkoutYearly:
    "https://grokbotter44.gumroad.com/l/mlxkqi?yearly=true&wanted=true",
} as const;

export type BillingInterval = "monthly" | "yearly";

export function formatEur(amountCents: number): string {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: pricing.currency,
    useGrouping: "always",
  }).format(amountCents / 100);
}
