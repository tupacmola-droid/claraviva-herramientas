import { getAffiliateLinks } from "@/config/affiliates";

export function AffiliateLinks() {
  const links = getAffiliateLinks();
  if (links.length === 0) return null;
  return (
    <section className="rounded-2xl border border-line bg-white p-4">
      <h2 className="font-display text-lg text-ink">Recursos recomendados</h2>
      <ul className="mt-3 space-y-2">
        {links.map((link) => (
          <li key={link.id}>
            <a
              href={link.href}
              className="font-semibold text-brand-dark underline"
              rel="sponsored noopener noreferrer"
              target="_blank"
            >
              {link.label}
            </a>
            {link.note ? (
              <span className="ml-2 text-sm text-muted">{link.note}</span>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
