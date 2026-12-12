"use client";

import { ExternalLink } from "lucide-react";
import { monetizationConfig, type PartnerOffer } from "@/data/monetization";
import { track } from "@/lib/analytics";

/**
 * Recommandations de services partenaires, filtrées par simulateur ou catégorie.
 * Ne rend rien tant que `monetizationConfig.partners.enabled` est faux ou que la liste est vide.
 */
export function PartnerOffers({ simulator, category }: { simulator: string; category: string }) {
  const { partners } = monetizationConfig;
  if (!partners.enabled) return null;
  const offers = (partners.offers as readonly PartnerOffer[]).filter(
    (o) => o.simulators?.includes(simulator) || o.categories?.includes(category),
  );
  if (offers.length === 0) return null;
  return (
    <aside aria-label="Offres partenaires" className="rounded-xl border border-border bg-card p-5">
      <p className="text-xs text-muted-foreground">Partenaires (liens commerciaux)</p>
      <ul className="mt-3 space-y-3">
        {offers.map((o) => (
          <li key={o.id} className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-foreground">{o.name}</p>
              <p className="text-sm text-muted-foreground">{o.description}</p>
            </div>
            <a
              href={o.url}
              target="_blank"
              rel="sponsored noopener"
              onClick={() => track("affiliate_click", { simulator, partner: o.id })}
              className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-primary-text"
            >
              {o.ctaLabel}
              <ExternalLink className="size-3.5" aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </aside>
  );
}
