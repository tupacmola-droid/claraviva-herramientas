import { LegalDraft } from "@/components/legal/LegalDraft";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Aviso legal",
  description: "Aviso legal de ClaraViva Herramientas.",
  path: "/aviso-legal",
});

export default function Page() {
  return (
    <LegalDraft title="Aviso legal">
      <p>
        Titular: Ousmane Sow. Domicilio: Alcalá de Henares (Madrid), España.
        Contacto:{" "}
        <a className="font-semibold text-brand-dark underline" href="mailto:ddp6ppjw@mail.grokbot.com">
          ddp6ppjw@mail.grokbot.com
        </a>
        .
      </p>
      <p>
        Este sitio ofrece herramientas online bajo la marca ClaraViva. Los
        cálculos fiscales son orientativos y no constituyen asesoramiento.
      </p>
      <p>
        Los pagos del plan Pro se procesan de forma segura por Gumroad, que
        actúa como vendedor y gestiona los impuestos.
      </p>
      <p className="rounded-2xl bg-warn-soft px-4 py-3 font-semibold text-warn">
        El NIF se añadirá más adelante. Esta página se actualizará cuando esté
        disponible.
      </p>
    </LegalDraft>
  );
}
