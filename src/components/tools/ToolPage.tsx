import type { ReactNode } from "react";
import { AdSlot } from "@/components/monetization/AdSlot";
import { AffiliateLinks } from "@/components/monetization/AffiliateLinks";
import { Faq, type FaqItem } from "@/components/seo/Faq";
import { JsonLd } from "@/components/seo/JsonLd";
import { getSiteUrl, site } from "@/config/site";

export function ToolPage({
  title,
  description,
  path,
  explanation,
  faq,
  children,
}: {
  title: string;
  description: string;
  path: string;
  explanation: ReactNode;
  faq: FaqItem[];
  children: ReactNode;
}) {
  const url = `${getSiteUrl()}${path}`;
  return (
    <article className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-8">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: title,
          description,
          url,
          applicationCategory: "BusinessApplication",
          operatingSystem: "Web",
          inLanguage: "es",
          offers: {
            "@type": "Offer",
            price: "0",
            priceCurrency: "EUR",
            description: "Modo gratuito limitado. El plan Pro desbloquea todas las funciones.",
          },
          publisher: {
            "@type": "Organization",
            name: site.brand,
          },
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faq.map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: { "@type": "Answer", text: item.answer },
          })),
        }}
      />
      <header className="space-y-3">
        <p className="text-sm font-semibold uppercase tracking-wide text-brand">
          ClaraViva Herramientas
        </p>
        <h1 className="font-display text-3xl text-ink sm:text-4xl">{title}</h1>
        <p className="max-w-3xl text-base leading-7 text-muted">{description}</p>
      </header>
      {children}
      <AdSlot />
      <section className="space-y-3 rounded-3xl border border-line bg-white p-5">
        <h2 className="font-display text-2xl text-ink">Cómo usarla</h2>
        <div className="space-y-3 text-sm leading-7 text-muted">{explanation}</div>
      </section>
      <Faq items={faq} />
      <AffiliateLinks />
    </article>
  );
}
