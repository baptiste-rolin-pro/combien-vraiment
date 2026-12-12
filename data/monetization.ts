/**
 * Configuration de la monétisation future. Tout est désactivé par défaut.
 *
 * Règles :
 * - aucun partenaire fictif : la liste `partners` reste vide tant qu'aucun contrat réel n'existe ;
 * - tout contenu sponsorisé est signalé comme tel (« Partenaire » / « Publicité ») ;
 * - les liens d'affiliation portent rel="sponsored noopener".
 */

export type AdPlacement = "simulator-after-results" | "simulator-sidebar" | "article-inline";

export interface PartnerOffer {
  id: string;
  name: string;
  description: string;
  url: string;
  /** Simulateurs ou catégories sur lesquels l'offre peut apparaître. */
  simulators?: string[];
  categories?: string[];
  ctaLabel: string;
}

export const monetizationConfig = {
  ads: {
    enabled: false,
    /** Ex. identifiant d'éditeur de la régie publicitaire, à renseigner le jour venu. */
    publisherId: "",
    placements: [] as AdPlacement[],
  },
  partners: {
    enabled: false,
    offers: [] as PartnerOffer[],
  },
  leads: {
    enabled: false,
  },
} as const;
