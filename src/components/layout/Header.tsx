"use client";

import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { useLicense } from "@/components/providers/AppProviders";

const links = [
  { href: "/#herramientas", label: "Herramientas" },
  { href: "/precios", label: "Precios" },
  { href: "/activar", label: "Activar Pro" },
];

export function Header() {
  const { plan } = useLicense();

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2 font-semibold text-ink">
            <Logo />
            <span className="font-display text-lg leading-none">
              ClaraViva
              <span className="block text-xs font-sans font-medium text-muted">
                Herramientas
              </span>
            </span>
          </Link>
          <span
            className={`rounded-full px-2.5 py-1 text-xs font-bold sm:hidden ${
              plan === "pro"
                ? "bg-brand text-white"
                : "bg-brand-soft text-brand-dark"
            }`}
          >
            {plan === "pro" ? "Pro" : "Gratis"}
          </span>
        </div>
        <nav aria-label="Principal" className="flex flex-wrap items-center gap-1">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-full px-3 py-2 text-sm font-semibold text-ink hover:bg-brand-soft"
            >
              {link.label}
            </Link>
          ))}
          <span
            className={`ml-auto hidden rounded-full px-2.5 py-1 text-xs font-bold sm:inline ${
              plan === "pro"
                ? "bg-brand text-white"
                : "bg-brand-soft text-brand-dark"
            }`}
          >
            {plan === "pro" ? "Pro" : "Gratis"}
          </span>
        </nav>
      </div>
    </header>
  );
}
