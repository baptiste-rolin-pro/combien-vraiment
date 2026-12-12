"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { ArrowUpRight, Search, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { categoryMap } from "@/data/categories";
import { simulators } from "@/data/simulators";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils/cn";
import { buildIndex, search } from "@/lib/utils/search";

const index = buildIndex(
  simulators.map((s) => ({
    ...s,
    id: s.slug,
    title: s.shortTitle,
    category: [categoryMap[s.category].name, ...(s.secondaryCategories ?? []).map((c) => categoryMap[c].name)].join(" "),
  })),
);

export default function SearchDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const router = useRouter();
  const listId = useId();
  const tracked = useRef("");

  const results = useMemo(() => (query.trim() ? search(index, query) : simulators), [query]);

  // Suivi de recherche anonyme : longueur de la requête et nombre de résultats seulement.
  useEffect(() => {
    const q = query.trim();
    if (!q) return;
    const id = setTimeout(() => {
      if (tracked.current === q) return;
      tracked.current = q;
      track("search_used", { query_length: q.length, results_count: results.length });
    }, 900);
    return () => clearTimeout(id);
  }, [query, results.length]);

  function go(slug: string) {
    onOpenChange(false);
    router.push(`/simulateurs/${slug}`);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter") {
      const target = results[active];
      if (target) go(target.slug);
    }
  }

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(o) => {
        onOpenChange(o);
        if (!o) {
          setQuery("");
          setActive(0);
        }
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-[2px]" />
        <Dialog.Content
          className="fixed left-1/2 top-[12vh] z-50 w-[calc(100vw-1.5rem)] max-w-xl -translate-x-1/2 overflow-hidden rounded-xl border border-border bg-card shadow-2xl"
          aria-describedby={undefined}
        >
          <Dialog.Title className="sr-only">Rechercher un simulateur</Dialog.Title>
          <div className="flex items-center gap-3 border-b border-border px-4">
            <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <input
              autoFocus
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActive(0);
              }}
              onKeyDown={onKeyDown}
              placeholder="Voiture, épargne, TJM, loyer…"
              role="combobox"
              aria-expanded="true"
              aria-controls={listId}
              aria-activedescendant={results[active] ? `${listId}-${results[active].slug}` : undefined}
              aria-label="Rechercher un simulateur"
              className="h-14 w-full bg-transparent text-[15px] text-foreground outline-none placeholder:text-muted-foreground"
            />
            <Dialog.Close className="rounded-md p-1.5 text-muted-foreground hover:bg-muted" aria-label="Fermer la recherche">
              <X className="size-4" aria-hidden="true" />
            </Dialog.Close>
          </div>
          {results.length > 0 ? (
            <ul id={listId} role="listbox" aria-label="Simulateurs" className="max-h-[60vh] overflow-y-auto p-2">
              {!query.trim() ? <li className="px-3 pb-1 pt-2 text-xs text-muted-foreground" role="presentation">Tous les simulateurs</li> : null}
              {results.map((s, i) => (
                <li key={s.slug} id={`${listId}-${s.slug}`} role="option" aria-selected={i === active}>
                  <Link
                    href={`/simulateurs/${s.slug}`}
                    onClick={() => onOpenChange(false)}
                    onMouseMove={() => setActive(i)}
                    tabIndex={-1}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2.5",
                      i === active ? "bg-muted" : "",
                    )}
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-md border border-border bg-background text-primary-text">
                      <Icon name={s.icon} className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-foreground">{s.shortTitle}</span>
                      <span className="block truncate text-xs text-muted-foreground">{s.description}</span>
                    </span>
                    <ArrowUpRight className={cn("size-4 shrink-0 text-muted-foreground", i === active ? "opacity-100" : "opacity-0")} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="px-6 py-10 text-center">
              <p className="text-sm font-medium text-foreground">Aucun simulateur ne correspond à « {query} ».</p>
              <p className="mt-1 text-sm text-muted-foreground">Essayez un mot plus général, comme « épargne », « salaire » ou « voiture ».</p>
              <Link
                href="/simulateurs"
                onClick={() => onOpenChange(false)}
                className="mt-4 inline-block text-sm font-medium text-primary-text underline-offset-4 hover:underline"
              >
                Voir tous les simulateurs
              </Link>
            </div>
          )}
          <div className="hidden items-center justify-between border-t border-border px-4 py-2 text-xs text-muted-foreground sm:flex">
            <span>
              <kbd className="rounded border border-border px-1">↑</kbd> <kbd className="rounded border border-border px-1">↓</kbd> pour naviguer,{" "}
              <kbd className="rounded border border-border px-1">Entrée</kbd> pour ouvrir
            </span>
            <span>
              <kbd className="rounded border border-border px-1">Échap</kbd> pour fermer
            </span>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
