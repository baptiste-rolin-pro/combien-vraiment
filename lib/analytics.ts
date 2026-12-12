/**
 * Analytics facultatif (Google Analytics 4).
 * - Désactivé par défaut : actif seulement si NEXT_PUBLIC_GA_ID est défini ET si l'utilisateur a consenti.
 * - Aucune valeur financière saisie n'est transmise : seuls des identifiants (slug, catégorie, méthode)
 *   et des compteurs passent par la liste blanche ci-dessous.
 */
import { getConsent } from "./consent";

export const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? "";

export type AnalyticsEvent =
  | "simulator_view"
  | "simulation_start"
  | "simulation_complete"
  | "simulation_reset"
  | "simulation_share"
  | "result_copy"
  | "search_used"
  | "related_simulator_click"
  | "affiliate_click";

/** Seules ces clés peuvent être envoyées. Aucune ne contient de montant saisi. */
export interface AnalyticsParams {
  simulator?: string;
  category?: string;
  target?: string;
  method?: "link" | "native" | "clipboard";
  results_count?: number;
  query_length?: number;
  partner?: string;
  placement?: string;
}

const ALLOWED_KEYS: readonly (keyof AnalyticsParams)[] = [
  "simulator",
  "category",
  "target",
  "method",
  "results_count",
  "query_length",
  "partner",
  "placement",
];

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

export function isAnalyticsEnabled(): boolean {
  return Boolean(GA_ID) && typeof window !== "undefined" && getConsent() === "granted";
}

export function track(event: AnalyticsEvent, params: AnalyticsParams = {}): void {
  if (!isAnalyticsEnabled() || typeof window.gtag !== "function") return;
  const safe: Record<string, string | number> = {};
  for (const key of ALLOWED_KEYS) {
    const value = params[key];
    if (typeof value === "string") safe[key] = value.slice(0, 64);
    else if (typeof value === "number" && Number.isFinite(value)) safe[key] = Math.round(value);
  }
  window.gtag("event", event, safe);
}
