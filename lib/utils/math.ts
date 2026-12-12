/**
 * Utilitaires numériques défensifs.
 * Objectif : aucune fonction de calcul ne doit renvoyer NaN ou Infinity.
 */

/** Renvoie `value` si c'est un nombre fini, sinon `fallback`. */
export function finite(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

/** Borne une valeur entre min et max (les valeurs non finies deviennent min). */
export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

/** Division sûre : renvoie null si le diviseur est nul ou si le résultat n'est pas fini. */
export function safeDiv(numerator: number, denominator: number): number | null {
  if (!Number.isFinite(numerator) || !Number.isFinite(denominator) || denominator === 0) {
    return null;
  }
  const result = numerator / denominator;
  return Number.isFinite(result) ? result : null;
}

/** Nombre positif ou nul (les valeurs négatives ou invalides deviennent 0). */
export function nonNegative(value: number): number {
  return Number.isFinite(value) && value > 0 ? value : 0;
}

/** Arrondi à n décimales, sans erreurs de représentation flottante courantes. */
export function round(value: number, decimals = 2): number {
  if (!Number.isFinite(value)) return 0;
  const factor = 10 ** decimals;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

/** Somme sûre d'une liste de nombres. */
export function sum(values: readonly number[]): number {
  return values.reduce((acc, v) => acc + finite(v), 0);
}

/**
 * Taux mensuel équivalent (actuariel) à un taux annuel exprimé en pourcentage.
 * (1 + i)^12 = 1 + r  →  i = (1 + r)^(1/12) − 1
 * Les taux inférieurs ou égaux à −100 % sont bornés à −99,99 %.
 */
export function monthlyRateFromAnnualPct(annualPct: number): number {
  const r = boundedRatePct(annualPct) / 100;
  return Math.pow(1 + r, 1 / 12) - 1;
}

/** Taux maximal accepté par les calculs (protège contre les dépassements numériques). */
export const MAX_RATE_PCT = 1000;

/** Borne un taux exprimé en pourcent entre −99,99 % et MAX_RATE_PCT. */
export function boundedRatePct(pct: number): number {
  return clamp(finite(pct), -99.99, MAX_RATE_PCT);
}
