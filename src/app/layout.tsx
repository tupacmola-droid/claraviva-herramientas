import type { Metadata } from "next";
import { Fraunces, Nunito_Sans } from "next/font/google";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { AppProviders } from "@/components/providers/AppProviders";
import { RegisterSW } from "@/components/pwa/RegisterSW";
import { getPublicCommerceConfig } from "@/config/commerce";
import { getSiteUrl, site } from "@/config/site";
import "./globals.css";

const nunito = Nunito_Sans({
  variable: "--font-nunito",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: site.name,
    template: `%s · ${site.shortName}`,
  },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.owner }],
  openGraph: {
    siteName: site.name,
    locale: site.locale,
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const commerce = getPublicCommerceConfig();

  return (
    <html
      lang="es"
      className={`${nunito.variable} ${fraunces.variable} h-full antialiased`}
    >
      <head>
        <meta property="og:title" content="ClaraViva Herramientas" />
        <meta property="og:image" content="/og.jpg" />
        <meta property="og:image:type" content="image/jpeg" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
      </head>
      <body className="flex min-h-full flex-col">
        <a className="skip-link" href="#contenido">
          Saltar al contenido
        </a>
        <AppProviders commerce={commerce}>
          <RegisterSW />
          <Header />
          <main id="contenido" className="flex-1">
            {children}
          </main>
          <Footer />
        </AppProviders>
      </body>
    </html>
  );
}
