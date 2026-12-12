import { Gift, Lock, Sigma, UserX, Zap } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { HeroActions } from "@/components/home/hero-actions";
import { HeroReceipt } from "@/components/home/hero-receipt";
import { SubscriptionDemo } from "@/components/home/subscription-demo";
import { JsonLd } from "@/components/json-ld";
import { Container } from "@/components/page-intro";
import { SimulatorCard } from "@/components/simulator-card";
import { Icon } from "@/components/ui/icon";
import { categories } from "@/data/categories";
import { featuredSimulators, getSimulatorsByCategory } from "@/data/simulators";
import { absoluteUrl, siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils/cn";

export const metadata: Metadata = {
  title: { absolute: "Combien Vraiment ? Simulateurs gratuits pour vos finances" },
  description:
    "Coût réel d'une voiture, salaire freelance, heures supplémentaires, achat ou location, épargne : des simulateurs gratuits, instantanés et sans inscription.",
  alternates: { canonical: "/" },
};

const BENEFITS = [
  { icon: Gift, title: "100 % gratuit", text: "Tous les simulateurs sont accessibles librement, sans version payante." },
  { icon: Zap, title: "Résultats instantanés", text: "Les résultats se mettent à jour à chaque modification." },
  { icon: UserX, title: "Sans inscription", text: "Aucun compte, aucune adresse e-mail demandée." },
  { icon: Sigma, title: "Calculs transparents", text: "Chaque page détaille ses formules et ses hypothèses." },
  { icon: Lock, title: "Traitement local", text: "Vos valeurs sont calculées dans votre navigateur et ne sont pas envoyées." },
];

/** Disposition de la grille des catégories (bento) : tailles différentes selon le nombre de simulateurs. */
const BENTO_SPANS = ["lg:col-span-5", "lg:col-span-7", "lg:col-span-4", "lg:col-span-4", "lg:col-span-4", "lg:col-span-12"];

export default function HomePage() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: siteConfig.name,
          url: absoluteUrl("/"),
          description: siteConfig.description,
          inLanguage: "fr-FR",
        }}
      />

      {/* Hero */}
      <section className="overflow-hidden border-b border-border">
        <Container className="grid items-center gap-14 py-14 sm:py-20 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-10 lg:py-24">
          <div className="max-w-xl">
            <h1 className="text-balance text-[2.5rem] font-semibold leading-[1.04] tracking-[-0.04em] text-foreground sm:text-6xl">
              Et si vous saviez combien ça vous coûte vraiment&nbsp;?
            </h1>
            <p className="mt-6 max-w-lg text-pretty text-lg leading-relaxed text-muted-foreground">
              Des simulateurs gratuits pour mieux comprendre votre argent, anticiper vos dépenses et prendre les bonnes
              décisions au quotidien.
            </p>
            <HeroActions />
          </div>
          <HeroReceipt />
        </Container>
      </section>

      {/* Sélection */}
      <section aria-labelledby="selection-title" className="py-20">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-xl">
              <h2 id="selection-title" className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                Par où commencer
              </h2>
              <p className="mt-2 text-muted-foreground">
                Notre sélection de simulateurs pour les décisions les plus courantes.
              </p>
            </div>
            <Link href="/simulateurs" className="text-sm font-medium text-primary-text underline-offset-4 hover:underline">
              Voir tous les simulateurs
            </Link>
          </div>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featuredSimulators.map((s) => (
              <li key={s.slug}>
                <SimulatorCard simulator={s} />
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* Démonstration */}
      <section aria-labelledby="demo-title" className="border-y border-border bg-muted/40 py-20">
        <Container>
          <div className="max-w-2xl">
            <h2 id="demo-title" className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Essayez tout de suite
            </h2>
            <p className="mt-2 text-muted-foreground">
              Quelques euros par mois semblent anodins. Voyez ce qu&apos;ils représentent avec le temps.
            </p>
          </div>
          <div className="mt-10">
            <SubscriptionDemo />
          </div>
        </Container>
      </section>

      {/* Catégories */}
      <section aria-labelledby="categories-title" className="py-20">
        <Container>
          <h2 id="categories-title" className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Explorer par thème
          </h2>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-12">
            {categories.map((c, i) => {
              const sims = getSimulatorsByCategory(c.slug);
              const wide = i === 5;
              return (
                <li key={c.slug} className={cn(BENTO_SPANS[i])}>
                  <div className="flex h-full flex-col rounded-xl border border-border bg-card p-6">
                    <div className={cn("flex gap-4", wide ? "sm:items-center" : "flex-col")}>
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary-text">
                        <Icon name={c.icon} className="size-5" />
                      </span>
                      <div>
                        <h3 className="text-base font-semibold tracking-tight text-foreground">
                          <Link href={`/categories/${c.slug}`} className="hover:underline hover:underline-offset-4">
                            {c.name}
                          </Link>
                        </h3>
                        <p className="mt-1 text-sm text-muted-foreground">{c.description}</p>
                      </div>
                    </div>
                    <ul className="mt-5 flex flex-wrap gap-2 pt-1">
                      {sims.map((s) => (
                        <li key={s.slug}>
                          <Link
                            href={`/simulateurs/${s.slug}`}
                            className="inline-flex items-center rounded-full border border-border px-3 py-1 text-sm text-foreground transition-colors hover:border-primary/40 hover:text-primary-text"
                          >
                            {s.shortTitle}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              );
            })}
          </ul>
        </Container>
      </section>

      {/* Avantages */}
      <section aria-labelledby="avantages-title" className="pb-8">
        <Container>
          <div className="rounded-2xl bg-foreground px-6 py-12 text-background sm:px-10 dark:border dark:border-border dark:bg-card dark:text-foreground">
            <h2 id="avantages-title" className="max-w-xl text-2xl font-semibold tracking-tight sm:text-3xl">
              Des chiffres clairs, sans contrepartie
            </h2>
            <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
              {BENEFITS.map((b) => (
                <li key={b.title}>
                  <b.icon className="size-5 opacity-80" aria-hidden="true" />
                  <h3 className="mt-3 text-[15px] font-semibold">{b.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed opacity-75">{b.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>
    </>
  );
}
