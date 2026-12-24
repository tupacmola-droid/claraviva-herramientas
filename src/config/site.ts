export const site = {
  name: "ClaraViva Herramientas",
  shortName: "ClaraViva",
  brand: "ClaraViva",
  owner: "Ousmane Sow",
  locale: "es_ES",
  description:
    "Herramientas online para autónomos y pequeños negocios en España: IVA e IRPF, facturas en PDF, códigos QR y precios con margen.",
  defaultUrl: "https://claraviva-herramientas.apps.grok.bot",
} as const;

export function getSiteUrl(
  env: Record<string, string | undefined> = process.env,
): string {
  const fromEnv = env.NEXT_PUBLIC_SITE_URL?.trim();
  if (fromEnv) return fromEnv.replace(/\/$/, "");
  return site.defaultUrl;
}

export function getOgImageUrl(
  env: Record<string, string | undefined> = process.env,
): string {
  return `${getSiteUrl(env)}/opengraph-image`;
}

export const tools = [
  {
    href: "/calculadora-iva-irpf",
    title: "Calculadora de IVA e IRPF",
    short: "IVA e IRPF",
    description:
      "Calcula base, IVA, retención de IRPF, recargo de equivalencia y total. También al revés, desde el total.",
  },
  {
    href: "/generador-facturas",
    title: "Generador de facturas en PDF",
    short: "Facturas PDF",
    description:
      "Crea una factura con tus datos, los del cliente, líneas, IVA e IRPF, y descárgala en PDF.",
  },
  {
    href: "/generador-codigos-qr",
    title: "Generador de códigos QR",
    short: "Códigos QR",
    description:
      "Genera códigos QR para una web, un texto, WhatsApp, WiFi o una tarjeta de contacto.",
  },
  {
    href: "/calculadora-precios-margenes",
    title: "Calculadora de precios y márgenes",
    short: "Precios y márgenes",
    description:
      "Pasa del coste al precio de venta con margen o markup, con y sin IVA, y calcula el punto de equilibrio.",
  },
] as const;
