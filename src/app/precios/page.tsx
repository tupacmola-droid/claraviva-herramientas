import Link from "next/link";
import { CheckoutButtons } from "@/components/monetization/CheckoutButtons";
import { JsonLd } from "@/components/seo/JsonLd";
import { formatEur, pricing } from "@/config/pricing";
import { getSiteUrl } from "@/config/site";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Precios",
  description:
    "Plan gratuito con límites y plan Pro de ClaraViva Herramientas. Precios en euros, IVA incluido.",
  path: "/precios",
});

const freeFeatures = [
  "Calculadoras con resultado completo",
  "Historial corto en el dispositivo",
  "Facturas PDF con marca «Hecho con ClaraViva»",
  "Hasta 3 facturas guardadas",
  "Códigos QR en PNG",
  "Cálculo básico de precios y márgenes",
];

const proFeatures = [
  "Sin marca de agua en las facturas",
  "Facturas ilimitadas",
  "Logo en facturas y códigos QR",
  "Exportación SVG de códigos QR",
  "Clientes y productos guardados",
  "Exportación CSV",
  "Historial amplio y punto de equilibrio",
];

export default function PricingPage() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-8">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: "ClaraViva Herramientas Pro",
          description: "Plan Pro de las herramientas de ClaraViva.",
          brand: { "@type": "Brand", name: "ClaraViva" },
          offers: [
            {
              "@type": "Offer",
              priceCurrency: "EUR",
              price: (pricing.monthly.amountCents / 100).toFixed(2),
              url: `${getSiteUrl()}/precios`,
            },
            {
              "@type": "Offer",
              priceCurrency: "EUR",
              price: (pricing.yearly.amountCents / 100).toFixed(2),
              url: `${getSiteUrl()}/precios`,
            },
          ],
        }}
      />
      <header className="space-y-3">
        <h1 className="font-display text-4xl text-ink">Precios</h1>
        <p className="max-w-2xl text-base leading-7 text-muted">
          Puedes usar las herramientas en modo gratuito. Pro desbloquea todas las
          funciones. Los precios están en euros e incluyen IVA.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-3xl border border-line bg-white p-5">
          <h2 className="font-display text-2xl text-ink">Gratis</h2>
          <p className="mt-2 text-3xl font-bold text-ink">0 €</p>
          <ul className="mt-4 space-y-2 text-sm leading-6 text-muted">
            {freeFeatures.map((item) => (
              <li key={item}>· {item}</li>
            ))}
          </ul>
        </section>
        <section className="rounded-3xl border border-brand bg-white p-5">
          <h2 className="font-display text-2xl text-ink">Pro</h2>
          <p className="mt-2 text-3xl font-bold text-ink">
            {formatEur(pricing.monthly.amountCents)}
            <span className="text-base font-medium text-muted">
              {" "}
              {pricing.monthly.intervalLabel}
            </span>
          </p>
          <p className="text-sm text-muted">
            o {formatEur(pricing.yearly.amountCents)} {pricing.yearly.intervalLabel}.
            IVA incluido.
          </p>
          <ul className="mt-4 space-y-2 text-sm leading-6 text-muted">
            {proFeatures.map((item) => (
              <li key={item}>· {item}</li>
            ))}
          </ul>
          <div className="mt-5">
            <CheckoutButtons />
          </div>
        </section>
      </div>

      <p className="text-sm text-muted">
        ¿Ya tienes una clave?{" "}
        <Link href="/activar" className="font-bold text-brand-dark underline">
          Activa Pro
        </Link>
        .
      </p>
    </div>
  );
}
