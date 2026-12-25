import Link from "next/link";
import { site } from "@/config/site";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-line bg-white">
      <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-8 text-sm text-muted">
        <p>
          {site.name} · Código abierto con licencia MIT · Los datos de las
          herramientas se quedan en tu dispositivo.
        </p>
        <nav aria-label="Legal" className="flex flex-wrap gap-x-4 gap-y-2">
          <Link href="/precios" className="hover:text-ink">
            Precios
          </Link>
          <Link href="/aviso-legal" className="hover:text-ink">
            Aviso legal
          </Link>
          <Link href="/privacidad" className="hover:text-ink">
            Privacidad
          </Link>
          <Link href="/condiciones-de-venta" className="hover:text-ink">
            Condiciones de venta
          </Link>
        </nav>
        <div className="flex flex-wrap items-center gap-3">
          <a
            href="https://startupbase.io/products/claraviva-herramientas?utm_source=startupbase&utm_medium=badge&utm_campaign=launch-badge-light"
            target="_blank"
            rel="noopener noreferrer"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://statics.startupbase.io/site/badges/launched-on-sb.svg"
              alt="Launched on StartupBase"
              height={55}
              style={{ height: "55px", width: "auto" }}
            />
          </a>
          <a
            target="_blank"
            rel="noopener"
            href="https://cazaproducto.com/productos/claraviva-herramientas"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              alt="ClaraViva Herramientas — CazaProducto"
              width={290}
              height={54}
              style={{ width: "290px", height: "auto", maxWidth: "100%" }}
              src="https://cazaproducto.com/productos/claraviva-herramientas/badge?theme=light"
            />
          </a>
        </div>
      </div>
    </footer>
  );
}
