import { LegalDraft } from "@/components/legal/LegalDraft";
import { formatEur, pricing } from "@/config/pricing";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Condiciones de venta",
  description: "Condiciones de venta del plan Pro de ClaraViva Herramientas.",
  path: "/condiciones-de-venta",
});

export default function Page() {
  return (
    <LegalDraft title="Condiciones de venta">
      <p>
        Titular: Ousmane Sow, Alcalá de Henares (Madrid), España. Contacto:{" "}
        <a className="font-semibold text-brand-dark underline" href="mailto:ddp6ppjw@mail.grokbot.com">
          ddp6ppjw@mail.grokbot.com
        </a>
        .
      </p>
      <p>
        El plan Pro es una suscripción mensual o anual:{" "}
        {formatEur(pricing.monthly.amountCents)} al mes o{" "}
        {formatEur(pricing.yearly.amountCents)} al año, IVA incluido. Eliges la
        periodicidad en la página de pago de Gumroad.
      </p>
      <p>
        Puedes cancelar la suscripción en cualquier momento desde el recibo de
        Gumroad. La cancelación evita renovaciones posteriores.
      </p>
      <p>
        Los pagos se procesan de forma segura por Gumroad, que actúa como
        vendedor (merchant of record) y gestiona los impuestos. Tras el pago
        recibirás una clave de licencia para activar Pro en este sitio.
      </p>
    </LegalDraft>
  );
}
