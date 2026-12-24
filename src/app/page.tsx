import Link from "next/link";
import { AdSlot } from "@/components/monetization/AdSlot";
import { AffiliateLinks } from "@/components/monetization/AffiliateLinks";
import { ProBadge } from "@/components/monetization/ProBadge";
import { JsonLd } from "@/components/seo/JsonLd";
import { formatEur, pricing } from "@/config/pricing";
import { getSiteUrl, site, tools } from "@/config/site";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Herramientas para autónomos y pequeños negocios",
  description: site.description,
  path: "/",
});

export default function HomePage() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-4 py-8">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: site.name,
          url: getSiteUrl(),
          inLanguage: "es",
          description: site.description,
        }}
      />
      <section className="rounded-[2rem] border border-line bg-white px-5 py-8 sm:px-8">
        <p className="text-sm font-semibold uppercase tracking-wide text-brand">
          ClaraViva
        </p>
        <h1 className="mt-2 font-display text-4xl leading-tight text-ink sm:text-5xl">
          Herramientas claras para autónomos
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-muted">
          Calcula IVA e IRPF, prepara una factura en PDF, crea un código QR o
          pon precio a lo que vendes. Pensado para autónomos y pequeños negocios
          en España, desde el móvil. El modo gratuito deja usar cada herramienta
          con límites. Pro desbloquea el resto.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="#herramientas"
            className="inline-flex min-h-12 items-center rounded-full bg-brand px-5 text-sm font-bold text-white"
          >
            Ver herramientas
          </Link>
          <Link
            href="/precios"
            className="inline-flex min-h-12 items-center rounded-full border border-line bg-white px-5 text-sm font-bold text-ink"
          >
            Pro desde {formatEur(pricing.monthly.amountCents)}
          </Link>
        </div>
      </section>

      <section id="herramientas" className="space-y-4">
        <h2 className="font-display text-2xl text-ink">Herramientas</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {tools.map((tool) => (
            <Link
              key={tool.href}
              href={tool.href}
              className="rounded-3xl border border-line bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-brand"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-xl text-ink">{tool.title}</h3>
                <span className="flex items-center gap-1">
                  <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-brand-dark">
                    Gratis
                  </span>
                  <ProBadge />
                </span>
              </div>
              <p className="mt-2 text-sm leading-6 text-muted">{tool.description}</p>
              <p className="mt-4 text-sm font-bold text-brand-dark">Abrir herramienta</p>
            </Link>
          ))}
        </div>
      </section>

      <AdSlot />
      <AffiliateLinks />
    </div>
  );
}
