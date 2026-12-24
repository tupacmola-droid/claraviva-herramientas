import { LegalDraft } from "@/components/legal/LegalDraft";
import { formatEur, pricing } from "@/config/pricing";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Condiciones de venta",
  description: "Borrador de condiciones de venta del plan Pro.",
  path: "/condiciones-de-venta",
});

export default function Page() {
  return (
    <LegalDraft title="Condiciones de venta">
      <p>
        El plan Pro se ofrece a {formatEur(pricing.monthly.amountCents)} al mes o{" "}
        {formatEur(pricing.yearly.amountCents)} al año, IVA incluido. El cobro lo
        realiza un proveedor merchant of record cuando los pagos estén
        configurados.
      </p>
      <p>
        Completa aquí el derecho de desistimiento, la duración de la
        suscripción, la cancelación y los datos del vendedor antes de publicar.
      </p>
    </LegalDraft>
  );
}
