import { describe, expect, it } from "vitest";
import { getOgImageUrl, getSiteUrl, site } from "@/config/site";

describe("site URL", () => {
  it("usa la URL de producción cuando no hay override", () => {
    expect(getSiteUrl({})).toBe("https://claraviva-herramientas.apps.grok.bot");
    expect(site.defaultUrl).toBe("https://claraviva-herramientas.apps.grok.bot");
    expect(getOgImageUrl({})).toBe(
      "https://claraviva-herramientas.apps.grok.bot/opengraph-image",
    );
  });

  it("respeta NEXT_PUBLIC_SITE_URL y quita la barra final", () => {
    expect(
      getSiteUrl({ NEXT_PUBLIC_SITE_URL: "https://example.com/" }),
    ).toBe("https://example.com");
    expect(
      getOgImageUrl({ NEXT_PUBLIC_SITE_URL: "http://localhost:3000" }),
    ).toBe("http://localhost:3000/opengraph-image");
  });
});
