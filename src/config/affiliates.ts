export type AffiliateLink = {
  id: string;
  label: string;
  href: string;
  note?: string;
};

function isAffiliateLink(value: unknown): value is AffiliateLink {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === "string" &&
    typeof item.label === "string" &&
    typeof item.href === "string" &&
    item.href.startsWith("https://")
  );
}

/** Lee enlaces de afiliado desde NEXT_PUBLIC_AFFILIATE_LINKS. Si falta o es inválido, no hay enlaces. */
export function getAffiliateLinks(
  raw = process.env.NEXT_PUBLIC_AFFILIATE_LINKS,
): AffiliateLink[] {
  if (!raw?.trim()) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isAffiliateLink);
  } catch {
    return [];
  }
}
