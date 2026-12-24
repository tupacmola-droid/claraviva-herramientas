import { LegalDraft } from "@/components/legal/LegalDraft";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Privacidad",
  description: "Borrador de política de privacidad de ClaraViva Herramientas.",
  path: "/privacidad",
});

export default function Page() {
  return (
    <LegalDraft title="Privacidad">
      <p>
        Las herramientas guardan datos en el dispositivo del usuario
        (localStorage e IndexedDB). No hay cuentas de usuario.
      </p>
      <p>
        Si se activa Pro, la clave de licencia se envía al servidor solo para
        comprobarla con el proveedor de pago. Completa aquí la información de
        responsable, base jurídica, plazos y derechos antes de publicar.
      </p>
    </LegalDraft>
  );
}
