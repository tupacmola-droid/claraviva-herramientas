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
      <h1 className="font-display text-4xl text-ink">{title}</h1>
      <div className="mt-4 space-y-4 text-sm leading-7 text-muted">{children}</div>
    </article>
  );
}
