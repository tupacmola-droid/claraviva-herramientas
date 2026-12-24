import { LegalDraft } from "@/components/legal/LegalDraft";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Privacidad",
  description: "Política de privacidad de ClaraViva Herramientas.",
  path: "/privacidad",
});

export default function Page() {
  return (
    <LegalDraft title="Privacidad">
      <p>
        Responsable: Ousmane Sow, Alcalá de Henares (Madrid), España. Contacto:{" "}
        <a className="font-semibold text-brand-dark underline" href="mailto:ddp6ppjw@mail.grokbot.com">
          ddp6ppjw@mail.grokbot.com
        </a>
        .
      </p>
      <p>
        Las herramientas funcionan en el navegador. Los datos de uso se guardan
        en tu dispositivo. No hay cuentas de usuario.
      </p>
      <p>
        Si activas Pro, solo se envía la clave de licencia a nuestro servidor
        para verificarla con Gumroad. No se envían los datos de las
        herramientas.
      </p>
      <p>
        Los pagos se procesan de forma segura por Gumroad, que actúa como
        vendedor y gestiona los impuestos. Gumroad trata los datos del cobro
        según su propia política.
      </p>
    </LegalDraft>
  );
}
