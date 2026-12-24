import { MarginCalculator } from "@/components/tools/MarginCalculator";
import { ToolPage } from "@/components/tools/ToolPage";
import { pageMetadata } from "@/lib/seo";

const title = "Calculadora de precios y márgenes";
const description =
  "Calcula el precio de venta a partir del coste, con margen o markup, con y sin IVA. Pro añade el punto de equilibrio.";

export const metadata = pageMetadata({
  title,
  description,
  path: "/calculadora-precios-margenes",
});

export default function Page() {
  return (
    <ToolPage
      title={title}
      description={description}
      path="/calculadora-precios-margenes"
      explanation={
        <>
          <p>
            El margen se calcula sobre el precio de venta. El markup se calcula
            sobre el coste. Un margen del 30 % no es lo mismo que un markup del
            30 %.
          </p>
        </>
      }
      faq={[
        {
          question: "¿Qué diferencia hay entre margen y markup?",
          answer:
            "El margen es el beneficio dividido entre el precio de venta. El markup es el beneficio dividido entre el coste.",
        },
        {
          question: "¿El precio incluye IVA?",
          answer:
            "La calculadora muestra el precio sin IVA y con IVA, según el tipo que elijas.",
        },
        {
          question: "¿Qué es el punto de equilibrio?",
          answer:
            "Es el número de unidades que tienes que vender para cubrir los costes fijos. Está disponible en Pro.",
        },
      ]}
    >
      <MarginCalculator />
    </ToolPage>
  );
}
