"use client";

import { formatEur, pricing } from "@/config/pricing";
import { useLicense } from "@/components/providers/AppProviders";

export function CheckoutButtons() {
  const { commerce, plan } = useLicense();

  if (plan === "pro") {
    return (
      <p className="rounded-2xl bg-brand-soft px-4 py-3 text-sm font-semibold text-brand-dark">
        Ya tienes Pro activo en este dispositivo.
      </p>
    );
  }

  if (!commerce.paymentsEnabled) {
    return (
      <div className="space-y-2">
        <button
          type="button"
          disabled
          className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-brand px-5 text-sm font-bold text-white opacity-70"
        >
          Pagos no disponibles
        </button>
        <p className="text-xs leading-5 text-muted">
          Los pagos no están activos ahora. No se puede contratar Pro ni se
          realiza ningún cobro.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-2">
      {commerce.checkout.monthly ? (
        <a
          href={commerce.checkout.monthly}
          className="inline-flex min-h-12 items-center justify-center rounded-full bg-brand px-5 text-sm font-bold text-white"
        >
          Pro mensual · {formatEur(pricing.monthly.amountCents)}
        </a>
      ) : null}
      {commerce.checkout.yearly ? (
        <a
          href={commerce.checkout.yearly}
          className="inline-flex min-h-12 items-center justify-center rounded-full border border-line px-5 text-sm font-bold text-ink"
        >
          Pro anual · {formatEur(pricing.yearly.amountCents)}
        </a>
      ) : null}
      <p className="text-xs leading-5 text-muted">
        Los pagos se procesan de forma segura por Gumroad, que actúa como
        vendedor y gestiona los impuestos. Después recibirás una clave de
        licencia para activar Pro.
      </p>
    </div>
  );
}
