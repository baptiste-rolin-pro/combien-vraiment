"use client";

import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { SimulatorCard } from "@/components/simulator-card";
import { categories, categoryMap } from "@/data/categories";
import { simulators } from "@/data/simulators";
import { cn } from "@/lib/utils/cn";
import { buildIndex, search } from "@/lib/utils/search";
import type { CategorySlug } from "@/types/simulator";

const index = buildIndex(
  simulators.map((s) => ({
    ...s,
    id: s.slug,
    title: s.shortTitle,
    category: [categoryMap[s.category].name, ...(s.secondaryCategories ?? []).map((c) => categoryMap[c].name)].join(" "),
  })),
);

/** Catalogue filtrable. Rendu complet côté serveur : sans JavaScript, tous les simulateurs restent visibles. */
export function CatalogBrowser() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategorySlug | "all">("all");

  const results = useMemo(() => {
    const base = query.trim()
      ? search(index, query)
          .map((r) => simulators.find((s) => s.slug === r.id))
          .filter((s): s is (typeof simulators)[number] => Boolean(s))
      : simulators;
    return category === "all"
      ? base
      : base.filter((s) => s.category === category || s.secondaryCategories?.includes(category));
  }, [query, category]);

  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <label htmlFor="catalog-search" className="sr-only">
            Filtrer les simulateurs
          </label>
          <input
            id="catalog-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filtrer : épargne, voiture, marge…"
            className="h-11 w-full rounded-md border border-border-strong/70 bg-card pl-9 pr-3 text-[15px] text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
          />
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrer par catégorie">
          {[{ slug: "all" as const, name: "Toutes" }, ...categories].map((c) => (
            <button
              key={c.slug}
              type="button"
              aria-pressed={category === c.slug}
              onClick={() => setCategory(c.slug)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-sm transition-colors",
                category === c.slug
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-card text-foreground hover:border-border-strong",
              )}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>
      <p className="mt-6 text-sm text-muted-foreground" aria-live="polite">
        {results.length} simulateur{results.length > 1 ? "s" : ""}
      </p>
      {results.length > 0 ? (
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((s) => (
            <li key={s.slug}>
              <SimulatorCard simulator={s} headingLevel="h2" />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-4 rounded-xl border border-dashed border-border p-10 text-center">
          <p className="font-medium text-foreground">Aucun simulateur ne correspond à cette recherche.</p>
          <p className="mt-1 text-sm text-muted-foreground">Essayez un terme plus général ou une autre catégorie.</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("all");
            }}
            className="mt-4 text-sm font-medium text-primary-text underline-offset-4 hover:underline"
          >
            Réinitialiser les filtres
          </button>
        </div>
      )}
    </div>
  );
}
