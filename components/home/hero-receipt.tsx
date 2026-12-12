"use client";

import { domAnimation, LazyMotion, m, useReducedMotion } from "motion/react";

const LINES = [
  { label: "Décote sur 6 ans", value: "13 000 €" },
  { label: "Carburant", value: "8 190 €" },
  { label: "Entretien", value: "4 200 €" },
  { label: "Assurance", value: "3 960 €" },
  { label: "Intérêts du crédit", value: "1 800 €" },
  { label: "Péages et divers", value: "2 220 €" },
];

/**
 * Composition du hero : l'étiquette du prix affiché face au ticket du coût réel.
 * Seule animation non déclenchée par l'utilisateur sur le site : l'impression du ticket, une fois.
 */
export function HeroReceipt() {
  const reduce = useReducedMotion();
  const line = (i: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: -6 },
          animate: { opacity: 1, y: 0 },
          transition: { delay: 0.25 + i * 0.09, duration: 0.28, ease: "easeOut" as const },
        };

  return (
    <LazyMotion features={domAnimation} strict>
      <div>
      <div className="relative mx-auto w-full max-w-[440px] pb-6 lg:ml-auto lg:mr-0">
        {/* Étiquette */}
        <div className="absolute -left-1 top-1 z-10 w-44 -rotate-6 sm:-left-8">
          <div className="relative rounded-lg border border-border bg-card px-4 py-3 shadow-lg shadow-slate-900/5">
            <span aria-hidden="true" className="absolute -left-1.5 top-1/2 size-3 -translate-y-1/2 rounded-full border border-border bg-background" />
            <p className="pl-2 text-xs text-muted-foreground">Prix affiché</p>
            <p className="amount pl-2 text-2xl text-foreground line-through decoration-danger-text/70 decoration-2">22 000 €</p>
          </div>
        </div>

        {/* Ticket */}
        <div className="ml-auto w-[88%] [filter:drop-shadow(0_18px_28px_rgba(15,23,42,0.16))] dark:[filter:drop-shadow(0_18px_28px_rgba(0,0,0,0.6))]">
        <div className="ticket-edge border-x border-border bg-paper px-6 pb-7 pt-8">
          <p className="pl-[38%] text-right text-xs leading-snug text-muted-foreground sm:pl-[30%]">
            Occasion récente, 13 000 km par an
          </p>
          <ul className="tabular mt-6 space-y-2.5 text-sm">
            {LINES.map((l, i) => (
              <m.li key={l.label} className="flex items-baseline gap-2" {...line(i)}>
                <span className="text-foreground/80">{l.label}</span>
                <span aria-hidden="true" className="mb-1 flex-1 border-b border-dotted border-border-strong" />
                <span className="font-medium text-foreground">{l.value}</span>
              </m.li>
            ))}
          </ul>
          <m.div
            className="mt-5 border-t-2 border-dashed border-border-strong pt-4"
            {...(reduce ? {} : { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { delay: 0.9, duration: 0.35 } })}
          >
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-medium text-foreground">Coût réel</span>
              <span className="amount text-[2rem] leading-none text-primary-text">463 €<span className="text-base font-medium text-muted-foreground">/mois</span></span>
            </div>
            <p className="mt-1 text-right text-xs text-muted-foreground">33 370 € sur 6 ans, 0,43 € par km</p>
          </m.div>
        </div>
        </div>

        {/* Autres résultats */}
        <div className="absolute -bottom-2 left-0 flex gap-2 sm:-left-6">
          <div className="rounded-lg border border-border bg-card px-3 py-2 shadow-md shadow-slate-900/5">
            <p className="text-[11px] text-muted-foreground">Abonnements</p>
            <p className="amount text-base text-foreground">1 390 €/an</p>
          </div>
          <div className="rounded-lg border border-border bg-card px-3 py-2 shadow-md shadow-slate-900/5">
            <p className="text-[11px] text-muted-foreground">TJM minimum</p>
            <p className="amount text-base text-foreground">307 €</p>
          </div>
        </div>
      </div>
      <p className="mt-6 text-center text-xs text-muted-foreground lg:text-right">
        Exemples illustratifs calculés avec nos simulateurs
      </p>
      </div>
    </LazyMotion>
  );
}
