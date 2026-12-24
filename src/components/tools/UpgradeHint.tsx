"use client";

import Link from "next/link";
import { ProBadge } from "@/components/monetization/ProBadge";
import { useLicense } from "@/components/providers/AppProviders";

export function UpgradeHint({ children }: { children: string }) {
  const { plan } = useLicense();
  if (plan === "pro") return null;
  return (
    <p className="flex flex-wrap items-center gap-2 rounded-2xl bg-brand-soft px-3 py-2 text-sm text-brand-dark">
      <ProBadge />
      <span>{children}</span>
      <Link href="/precios" className="font-bold underline">
        Ver Pro
      </Link>
    </p>
  );
}
