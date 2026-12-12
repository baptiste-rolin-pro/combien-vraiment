"use client";

import Link from "next/link";
import { useState } from "react";
import { NumberInput } from "@/components/ui/number-input";
import { Slider } from "@/components/ui/slider";
import { useAnimatedNumber } from "@/hooks/use-animated-number";
import { costOverMonths } from "@/lib/calculations/subscriptions";
import { formatEUR } from "@/lib/utils/format";

function Amount({ value }: { value: number }) {
  const v = useAnimatedNumber(value);
  return <>{formatEUR(v, 0)}</>;
}

/** Mini-simulateur de la page d'accueil : coût d'un montant mensuel sur 1, 5 et 10 ans. */
export function SubscriptionDemo() {
  const [monthly, setMonthly] = useState(45);
  const periods = [
    { label: "En 1 an", months: 12 },
    { label: "En 5 ans", months: 60 },
    { label: "En 10 ans", months: 120 },
  ];
  return (
    <div className="grid gap-8 rounded-2xl border border-border bg-card p-6 sm:p-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12">
      <div>
        <label htmlFor="demo-monthly" className="text-sm font-medium text-foreground">
          Vos abonnements vous coûtent chaque mois
        </label>
        <NumberInput
          id="demo-monthly"
          className="mt-2"
          value={monthly}
          onChange={setMonthly}
          min={0}
          max={5000}
          decimals={2}
          suffix="€/mois"
        />
        <Slider
          className="mt-4"
          label="Montant mensuel des abonnements"
          value={monthly}
          min={0}
          max={300}
          step={1}
          valueText={`${monthly} euros par mois`}
          onValueChange={setMonthly}
        />
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          Streaming, musique, salle de sport, stockage en ligne : additionnez vos prélèvements et faites glisser le curseur.
        </p>
      </div>
      <div>
        <dl className="grid grid-cols-3 gap-px overflow-hidden rounded-xl border border-border bg-border">
          {periods.map((p) => (
            <div key={p.label} className="bg-card p-4 sm:p-5">
              <dt className="text-xs text-muted-foreground sm:text-sm">{p.label}</dt>
              <dd className="amount mt-2 text-xl text-foreground sm:text-3xl">
                <Amount value={costOverMonths(monthly, p.months)} />
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground" aria-live="polite">
          Sur dix ans, {formatEUR(monthly, monthly % 1 ? 2 : 0)} par mois représentent{" "}
          <strong className="font-medium text-foreground">{formatEUR(costOverMonths(monthly, 120), 0)}</strong>, à tarifs
          constants.
        </p>
        <Link
          href="/simulateurs/cout-abonnements"
          className="mt-5 inline-flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
        >
          Détailler mes abonnements
        </Link>
      </div>
    </div>
  );
}
