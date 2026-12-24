import { areAdsEnabled } from "@/config/commerce";

export function AdSlot({ label = "Publicidad" }: { label?: string }) {
  if (!areAdsEnabled()) return null;
  return (
    <aside
      aria-label={label}
      className="rounded-2xl border border-dashed border-line bg-white px-4 py-6 text-center text-sm text-muted"
    >
      Hueco de anuncio preparado. Añade aquí el código de tu red cuando actives
      NEXT_PUBLIC_ADS_ENABLED.
    </aside>
  );
}
