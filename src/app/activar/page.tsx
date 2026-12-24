import { ActivateForm } from "@/components/license/ActivateForm";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Activar Pro",
  description: "Introduce tu clave de licencia para activar ClaraViva Herramientas Pro.",
  path: "/activar",
});

export default function ActivatePage() {
  return (
    <div className="mx-auto w-full max-w-xl px-4 py-8">
      <h1 className="font-display text-4xl text-ink">Activar Pro</h1>
      <p className="mt-3 text-sm leading-7 text-muted">
        Si ya has pagado, pega aquí la clave de licencia que te envió Gumroad.
        La comprobación se hace en el servidor. La clave se guarda solo en este
        dispositivo. Los pagos se procesan de forma segura por Gumroad, que
        actúa como vendedor y gestiona los impuestos.
      </p>
      <div className="mt-6">
        <ActivateForm />
      </div>
    </div>
  );
}
