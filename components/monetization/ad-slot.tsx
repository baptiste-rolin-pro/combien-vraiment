import { monetizationConfig, type AdPlacement } from "@/data/monetization";

/**
 * Emplacement publicitaire réservé. Ne rend rien tant que la publicité est désactivée.
 * Une fois activé, l'espace est réservé à hauteur fixe pour éviter tout décalage de mise en page.
 */
export function AdSlot({ placement }: { placement: AdPlacement }) {
  const { ads } = monetizationConfig;
  if (!ads.enabled || !(ads.placements as readonly AdPlacement[]).includes(placement)) return null;
  return (
    <aside aria-label="Publicité" className="rounded-xl border border-dashed border-border p-3" data-ad-placement={placement}>
      <p className="text-[11px] text-muted-foreground">Publicité</p>
      <div className="mt-2 min-h-[250px]" />
    </aside>
  );
}
