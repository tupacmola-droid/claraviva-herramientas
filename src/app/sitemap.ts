import type { MetadataRoute } from "next";
import { getSiteUrl, tools } from "@/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getSiteUrl();
  const pages = [
    "",
    "/precios",
    "/activar",
    "/aviso-legal",
    "/privacidad",
    "/condiciones-de-venta",
    ...tools.map((tool) => tool.href),
  ];

  return pages.map((path) => ({
    url: `${base}${path || "/"}`,
    lastModified: "2026-12-24",
    changeFrequency: path === "" ? "weekly" : "monthly",
    priority: path === "" ? 1 : 0.7,
  }));
}
