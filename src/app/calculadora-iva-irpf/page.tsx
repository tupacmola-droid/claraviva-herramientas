import { IvaCalculator } from "@/components/tools/IvaCalculator";
import { ToolPage } from "@/components/tools/ToolPage";
import { pageMetadata } from "@/lib/seo";

const title = "Calculadora de IVA e IRPF";
const description =
  "Calcula la base, el IVA, la retención de IRPF, el recargo de equivalencia y el total de una factura en España. También al revés, desde el total.";

export const metadata = pageMetadata({
  title,
  description,
  path: "/calculadora-iva-irpf",
});

export default function Page() {
  return (
    <ToolPage
      title={title}
      description={description}
      path="/calculadora-iva-irpf"
      explanation={
        <>
          <p>
            Elige si partes de la base imponible o del total que quieres cobrar.
            Después indica el tipo de IVA, la retención de IRPF y, si procede, el
            recargo de equivalencia.
          </p>
          <p>
            En 2026, en territorio común, el IVA general es el 21 %, el reducido
            el 10 % y el superreducido el 4 %. También existe el tipo 0 % en
            determinadas operaciones. La retención general de actividades
            profesionales es el 15 %, o el 7 % el año de inicio y los dos
            siguientes si cumples los requisitos.
          </p>
        </>
      }
      faq={[
        {
          question: "¿Qué tipos de IVA usa esta calculadora?",
          answer:
            "Usa los tipos vigentes en territorio común: 21 %, 10 %, 4 % y 0 %. Canarias, Ceuta y Melilla tienen IGIC o IPSI.",
        },
        {
          question: "¿Cuándo se aplica la retención del 7 %?",
          answer:
            "Los profesionales nuevos pueden aplicar el 7 % el año de inicio y los dos siguientes, si no ejercieron esa actividad el año anterior y lo comunican al cliente.",
        },
        {
          question: "¿Esto sustituye el consejo de un gestor?",
          answer:
            "No. El resultado es orientativo y no es asesoramiento fiscal.",
        },
      ]}
    >
      <IvaCalculator />
    </ToolPage>
  );
}
