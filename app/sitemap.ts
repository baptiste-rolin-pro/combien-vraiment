import type { MetadataRoute } from "next";
import { categories } from "@/data/categories";
import { simulators } from "@/data/simulators";
import { absoluteUrl, siteConfig } from "@/lib/site";

/** Sitemap généré à partir du registre : un nouveau simulateur y apparaît automatiquement. */
export default function sitemap(): MetadataRoute.Sitemap {
  const latest = simulators.map((s) => s.updatedAt).sort().at(-1) ?? siteConfig.updatedAt;
  return [
    { url: absoluteUrl("/"), lastModified: latest, changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/simulateurs"), lastModified: latest, changeFrequency: "weekly", priority: 0.9 },
    ...simulators.map((s) => ({
      url: absoluteUrl(`/simulateurs/${s.slug}`),
      lastModified: s.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...categories.map((c) => ({
      url: absoluteUrl(`/categories/${c.slug}`),
      lastModified: latest,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...["/a-propos", "/mentions-legales", "/confidentialite"].map((path) => ({
      url: absoluteUrl(path),
      lastModified: siteConfig.updatedAt,
      changeFrequency: "yearly" as const,
      priority: 0.3,
    })),
  ];
}
