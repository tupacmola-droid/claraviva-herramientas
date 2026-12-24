import type { ReactNode } from "react";

export function LegalDraft({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <article className="mx-auto w-full max-w-3xl px-4 py-8">
      <p className="rounded-2xl bg-warn-soft px-4 py-3 text-sm font-semibold text-warn">
        Borrador pendiente de revisión jurídica. No publiques este texto sin
        revisarlo.
      </p>
      <h1 className="mt-6 font-display text-4xl text-ink">{title}</h1>
      <div className="mt-4 space-y-4 text-sm leading-7 text-muted">{children}</div>
    </article>
  );
}
