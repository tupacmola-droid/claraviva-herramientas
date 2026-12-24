import { QrGenerator } from "@/components/tools/QrGenerator";
import { ToolPage } from "@/components/tools/ToolPage";
import { pageMetadata } from "@/lib/seo";

const title = "Generador de códigos QR";
const description =
  "Genera códigos QR para una web, un texto, WhatsApp, WiFi o una tarjeta de contacto. Elige colores y descarga el PNG.";

export const metadata = pageMetadata({
  title,
  description,
  path: "/generador-codigos-qr",
});

export default function Page() {
  return (
    <ToolPage
      title={title}
      description={description}
      path="/generador-codigos-qr"
      explanation={
        <>
          <p>
            Elige el tipo de contenido, completa los datos y descarga el código.
            El modo gratuito exporta PNG. Pro permite SVG y un logo en el centro.
          </p>
        </>
      }
      faq={[
        {
          question: "¿Puedo crear un QR de WiFi?",
          answer:
            "Sí. Indica el nombre de la red, la contraseña y el tipo de seguridad. El móvil podrá conectarse al escanearlo.",
        },
        {
          question: "¿El código se genera en un servidor?",
          answer:
            "No. El QR se genera en tu navegador.",
        },
        {
          question: "¿Qué incluye Pro?",
          answer: "Descarga SVG y logo en el centro del código.",
        },
      ]}
    >
      <QrGenerator />
    </ToolPage>
  );
}
