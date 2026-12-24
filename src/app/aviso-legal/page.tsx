import { LegalDraft } from "@/components/legal/LegalDraft";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Aviso legal",
  description: "Borrador de aviso legal de ClaraViva Herramientas.",
  path: "/aviso-legal",
});

export default function Page() {
  return (
    <LegalDraft title="Aviso legal">
      <p>
        Titular previsto: Ousmane Sow, marca ClaraViva. Completa aquí el nombre
        o razón social, NIF, domicilio y correo de contacto antes de publicar.
      </p>
      <p>
        Este sitio ofrece herramientas online. Los cálculos fiscales son
        orientativos y no constituyen asesoramiento.
      </p>
    </LegalDraft>
  );
}
