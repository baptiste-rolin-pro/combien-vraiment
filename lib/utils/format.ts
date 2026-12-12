/**
 * Formatage au format français (fr-FR) : montants en euros, pourcentages, nombres, dates.
 * Les formatters sont mis en cache pour éviter de recréer des Intl.NumberFormat à chaque rendu.
 */

const cache = new Map<string, Intl.NumberFormat>();

function getFormatter(key: string, options: Intl.NumberFormatOptions): Intl.NumberFormat {
  let formatter = cache.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat("fr-FR", options);
    cache.set(key, formatter);
  }
  return formatter;
}

const DASH = "—";

/** Normalise -0 en 0 pour éviter l'affichage « -0 € ». */
function normalizeZero(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) === 0 ? 0 : value;
}

/**
 * Montant en euros. Par défaut : 0 décimale au-delà de 1 000 €, 2 décimales en dessous de 100 €.
 */
export function formatEUR(value: number | null | undefined, decimals?: number): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return DASH;
  const d = decimals ?? (Math.abs(value) >= 100 ? 0 : 2);
  const v = normalizeZero(value, d);
  return getFormatter(`eur-${d}`, {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: d,
    maximumFractionDigits: d,
  }).format(v);
}

/** Montant compact pour les axes de graphiques (ex. « 12 k€ », « 1,2 M€ »). */
export function formatEURCompact(value: number): string {
  if (!Number.isFinite(value)) return DASH;
  const abs = Math.abs(value);
  if (abs >= 1_000_000) {
    return `${formatNumber(value / 1_000_000, abs >= 10_000_000 ? 0 : 1)} M€`;
  }
  if (abs >= 10_000) return `${formatNumber(value / 1_000, 0)} k€`;
  if (abs >= 1_000) return `${formatNumber(value / 1_000, 1).replace(/,0$/, "")} k€`;
  return `${formatNumber(value, 0)} €`;
}

/** Nombre au format français. */
export function formatNumber(value: number | null | undefined, decimals = 0): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return DASH;
  const v = normalizeZero(value, decimals);
  return getFormatter(`num-${decimals}`, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(v);
}

/** Pourcentage à partir d'une valeur exprimée en pourcent (ex. 25,6 → « 25,6 % »). */
export function formatPercent(valuePct: number | null | undefined, decimals = 1): string {
  if (valuePct === null || valuePct === undefined || !Number.isFinite(valuePct)) return DASH;
  const v = normalizeZero(valuePct / 100, decimals + 2);
  return getFormatter(`pct-${decimals}`, {
    style: "percent",
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  }).format(v);
}

/** Durée en mois exprimée en « x ans et y mois ». */
export function formatDuration(totalMonths: number | null | undefined): string {
  if (totalMonths === null || totalMonths === undefined || !Number.isFinite(totalMonths)) {
    return DASH;
  }
  const months = Math.max(0, Math.round(totalMonths));
  const years = Math.floor(months / 12);
  const rest = months % 12;
  const y = years > 0 ? `${years} an${years > 1 ? "s" : ""}` : "";
  const m = rest > 0 ? `${rest} mois` : "";
  if (y && m) return `${y} et ${m}`;
  return y || m || "0 mois";
}

/** Date au format « mars 2031 ». */
export function formatMonthYear(date: Date): string {
  return new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric" }).format(date);
}

/** Date longue « 12 décembre 2026 ». */
export function formatLongDate(isoDate: string): string {
  const d = new Date(`${isoDate}T12:00:00Z`);
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(d);
}

/** Ajoute n mois à une date (sans muter l'original). */
export function addMonths(date: Date, months: number): Date {
  const d = new Date(date.getTime());
  d.setMonth(d.getMonth() + Math.round(months));
  return d;
}
