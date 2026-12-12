/** Configuration globale du site. L'URL publique se règle via NEXT_PUBLIC_SITE_URL. */
function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/+$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}

export const siteConfig = {
  name: "Combien Vraiment ?",
  tagline: "Comprenez vos dépenses. Prenez de meilleures décisions.",
  description:
    "Des simulateurs gratuits pour mieux comprendre votre argent, anticiper vos dépenses et prendre les bonnes décisions au quotidien. Sans inscription, calculs réalisés sur votre appareil.",
  url: resolveSiteUrl(),
  locale: "fr_FR",
  /** Date de dernière mise à jour des pages institutionnelles. */
  updatedAt: "2026-12-12",
} as const;

export function absoluteUrl(path = "/"): string {
  return `${siteConfig.url}${path.startsWith("/") ? path : `/${path}`}`;
}
