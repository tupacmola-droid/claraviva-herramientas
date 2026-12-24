import { InvoiceGenerator } from "@/components/tools/InvoiceGenerator";
import { ToolPage } from "@/components/tools/ToolPage";
import { pageMetadata } from "@/lib/seo";

const title = "Generador de facturas en PDF";
const description =
  "Crea una factura con datos del emisor y del cliente, líneas, IVA e IRPF, y descárgala en PDF. Los datos se guardan en tu dispositivo.";

export const metadata = pageMetadata({
  title,
  description,
  path: "/generador-facturas",
});

export default function Page() {
  return (
    <ToolPage
      title={title}
      description={description}
      path="/generador-facturas"
      explanation={
        <>
          <p>
            Completa tus datos, los del cliente, el número, la fecha y las
            líneas. Puedes subir un logo y descargar el PDF. El modo gratuito
            añade la marca «Hecho con ClaraViva» y permite guardar hasta 3
            facturas en este dispositivo.
          </p>
          <p>
            Esta herramienta no es un software de facturación certificado y no
            sustituye un sistema adaptado a Verifactu.
          </p>
        </>
      }
      faq={[
        {
          question: "¿Dónde se guardan las facturas?",
          answer:
            "En tu navegador, con IndexedDB y almacenamiento local. No hay cuentas ni base de datos en el servidor.",
        },
        {
          question: "¿Sirve para cumplir Verifactu?",
          answer:
            "No. Este generador no sustituye un software de facturación certificado.",
        },
        {
          question: "¿Qué desbloquea Pro?",
          answer:
            "Facturas sin marca de agua, guardado ilimitado, clientes y productos guardados, y exportación CSV.",
        },
      ]}
    >
      <InvoiceGenerator />
    </ToolPage>
  );
}
