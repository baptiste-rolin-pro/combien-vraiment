"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useAnimatedNumber } from "@/hooks/use-animated-number";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { cn } from "@/lib/utils/cn";

/** Disposition commune : paramètres à gauche, résultats à droite (empilés sur mobile). */
export function SimulatorShell({
  params,
  results,
  mobileSummary,
}: {
  params: ReactNode;
  results: ReactNode;
  mobileSummary?: { label: string; value: string };
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const resultsRef = useRef<HTMLElement>(null);
  const [showBar, setShowBar] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    const res = resultsRef.current;
    if (!container || !res || typeof IntersectionObserver === "undefined") return;
    let containerVisible = false;
    let resultsVisible = false;
    const update = () => setShowBar(containerVisible && !resultsVisible);
    const o1 = new IntersectionObserver(([e]) => {
      containerVisible = Boolean(e?.isIntersecting);
      update();
    });
    const o2 = new IntersectionObserver(
      ([e]) => {
        resultsVisible = Boolean(e?.isIntersecting);
        update();
      },
      { rootMargin: "0px 0px -35% 0px" },
    );
    o1.observe(container);
    o2.observe(res);
    return () => {
      o1.disconnect();
      o2.disconnect();
    };
  }, []);

  return (
    <div ref={containerRef} className="grid items-start gap-5 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)] lg:gap-8">
      <section aria-labelledby="params-title" className="rounded-xl border border-border bg-card p-5 sm:p-6">
        {params}
      </section>
      <section ref={resultsRef} id="resultats" aria-labelledby="results-title" className="min-w-0 space-y-5">
        {results}
      </section>
      {mobileSummary ? (
        <a
          href="#resultats"
          data-no-print
          className={cn(
            "fixed inset-x-3 bottom-3 z-30 flex items-center justify-between gap-3 rounded-xl bg-foreground px-4 py-3 text-background shadow-xl transition-all duration-200 lg:hidden",
            showBar ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0",
          )}
          aria-hidden={!showBar}
          tabIndex={showBar ? 0 : -1}
        >
          <span className="text-sm opacity-80">{mobileSummary.label}</span>
          <span className="amount text-lg">{mobileSummary.value}</span>
        </a>
      ) : null}
    </div>
  );
}

export function PanelHeading({ id, children, actions }: { id: string; children: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <h2 id={id} className="text-base font-semibold tracking-tight text-foreground">
        {children}
      </h2>
      {actions}
    </div>
  );
}

/** Résultat principal mis en évidence. */
export function ResultHero({
  label,
  value,
  format,
  caption,
  children,
  tone = "default",
}: {
  label: string;
  value: number | null;
  format: (v: number) => string;
  caption?: ReactNode;
  children?: ReactNode;
  tone?: "default" | "positive" | "negative";
}) {
  const animated = useAnimatedNumber(value ?? 0);
  return (
    <div className="rounded-xl border border-border bg-card p-5 sm:p-6">
      <h2 id="results-title" className="text-sm font-medium text-muted-foreground">
        {label}
      </h2>
      <p
        className={cn(
          "amount mt-2 text-[2.6rem] leading-none sm:text-5xl",
          tone === "positive" && "text-accent-text",
          tone === "negative" && "text-danger-text",
        )}
      >
        {value === null ? "—" : format(animated)}
      </p>
      {caption ? <div className="mt-3 text-sm leading-relaxed text-muted-foreground">{caption}</div> : null}
      {children ? <div className="mt-5">{children}</div> : null}
    </div>
  );
}

export interface StatItem {
  label: string;
  value: string;
  hint?: string;
  emphasis?: boolean;
}

export function StatGrid({ items, columns = 2 }: { items: StatItem[]; columns?: 2 | 3 }) {
  return (
    <dl
      className={cn(
        "grid gap-px overflow-hidden rounded-xl border border-border bg-border",
        columns === 3 ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-2",
      )}
    >
      {items.map((item) => (
        <div key={item.label} className="min-w-0 bg-card p-4">
          <dt className="text-xs leading-snug text-muted-foreground">{item.label}</dt>
          <dd className={cn("amount mt-1.5 truncate text-lg sm:text-xl", item.emphasis && "text-primary-text")}>
            {item.value}
          </dd>
          {item.hint ? <dd className="mt-0.5 text-xs text-muted-foreground">{item.hint}</dd> : null}
        </div>
      ))}
    </dl>
  );
}

/** Analyse synthétique en langage courant. */
export function Insight({ title = "Ce qu'il faut retenir", children }: { title?: string; children: ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-paper p-5">
      <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      <div className="mt-2 space-y-2 text-sm leading-relaxed text-foreground/85">{children}</div>
    </div>
  );
}

export function ChartCard({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <figure className={cn("rounded-xl border border-border bg-card p-5", className)}>
      <figcaption className="mb-4">
        <span className="block text-sm font-semibold text-foreground">{title}</span>
        {description ? <span className="mt-0.5 block text-xs text-muted-foreground">{description}</span> : null}
      </figcaption>
      {children}
    </figure>
  );
}

/** Annonce (différée) du résultat principal aux lecteurs d'écran. */
export function LiveSummary({ text }: { text: string }) {
  const debounced = useDebouncedValue(text, 1200);
  return (
    <p className="sr-only" aria-live="polite" aria-atomic="true">
      {debounced}
    </p>
  );
}
