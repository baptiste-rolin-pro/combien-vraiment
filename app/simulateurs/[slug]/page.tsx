import { Lock, UserX, Zap } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { EditorialSection, FaqSection, SourcesList } from "@/components/editorial";
import { JsonLd } from "@/components/json-ld";
import { AdSlot } from "@/components/monetization/ad-slot";
import { PartnerOffers } from "@/components/monetization/partner-offers";
import { Container } from "@/components/page-intro";
import { SimulatorCard } from "@/components/simulator-card";
import { simulatorComponents } from "@/components/simulators";
import { Callout } from "@/components/ui/callout";
import { simulatorContent } from "@/content/simulators";
import { categoryMap } from "@/data/categories";
import { getRelatedSimulators, getSimulator, simulators } from "@/data/simulators";
import { absoluteUrl, siteConfig } from "@/lib/site";
import { formatLongDate } from "@/lib/utils/format";

/** Toute adresse absente du registre renvoie une vraie erreur 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return simulators.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/simulateurs/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const sim = getSimulator(slug);
  if (!sim) return {};
  const url = `/simulateurs/${sim.slug}`;
  return {
    // Titre sans suffixe de marque pour rester sous ~60 caractères dans les résultats de recherche.
    title: { absolute: sim.metaTitle },
    description: sim.metaDescription,
    alternates: { canonical: url },
    openGraph: { type: "website", url, title: sim.metaTitle, description: sim.metaDescription, siteName: siteConfig.name },
    twitter: { card: "summary_large_image", title: sim.metaTitle, description: sim.metaDescription },
  };
}

const TOC = [
  { id: "resultats-explication", label: "Comprendre vos résultats" },
  { id: "methode", label: "Méthode de calcul" },
  { id: "exemple", label: "Exemple concret" },
  { id: "limites", label: "Limites et hypothèses" },
  { id: "conseils", label: "Conseils pratiques" },
  { id: "faq", label: "Questions fréquentes" },
];

export default async function SimulatorPage({ params }: PageProps<"/simulateurs/[slug]">) {
  const { slug } = await params;
  const sim = getSimulator(slug);
  const content = simulatorContent[slug];
  const Simulator = simulatorComponents[slug];
  if (!sim || !content || !Simulator) notFound();

  const category = categoryMap[sim.category];
  const related = getRelatedSimulators(sim.slug);
  const url = absoluteUrl(`/simulateurs/${sim.slug}`);

  return (
    <>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: sim.shortTitle,
            headline: sim.title,
            description: sim.metaDescription,
            url,
            applicationCategory: "FinanceApplication",
            operatingSystem: "Tous systèmes (navigateur web)",
            browserRequirements: "Nécessite JavaScript pour les calculs interactifs",
            inLanguage: "fr-FR",
            isAccessibleForFree: true,
            offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
            dateModified: sim.updatedAt,
            publisher: { "@type": "Organization", name: siteConfig.name, url: absoluteUrl("/") },
          },
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: content.faq.map((f) => ({
              "@type": "Question",
              name: f.question,
              acceptedAnswer: { "@type": "Answer", text: f.answer },
            })),
          },
        ]}
      />

      <Container className="pt-8 sm:pt-10">
        <Breadcrumbs
          items={[
            { name: "Simulateurs", href: "/simulateurs" },
            { name: sim.shortTitle, href: `/simulateurs/${sim.slug}` },
          ]}
        />
        <header className="mt-8 max-w-3xl">
          <Link
            href={`/categories/${category.slug}`}
            className="inline-flex items-center rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            {category.name}
          </Link>
          <h1 className="mt-4 text-balance text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-[2.75rem] sm:leading-[1.08]">
            {sim.title}
          </h1>
          <p className="mt-4 text-pretty text-[17px] leading-relaxed text-muted-foreground">{content.intro}</p>
          <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
            <li className="flex items-center gap-1.5">
              <Zap className="size-4 text-primary-text" aria-hidden="true" />
              Résultat instantané
            </li>
            <li className="flex items-center gap-1.5">
              <UserX className="size-4 text-primary-text" aria-hidden="true" />
              Sans inscription
            </li>
            <li className="flex items-center gap-1.5">
              <Lock className="size-4 text-primary-text" aria-hidden="true" />
              Calcul sur votre appareil
            </li>
          </ul>
        </header>

        <div className="mt-10">
          <Simulator />
        </div>

        <Callout tone="info" className="mt-6" role="note">
          {content.disclaimer}
        </Callout>

        <div className="mt-6 space-y-6 empty:hidden">
          <PartnerOffers simulator={sim.slug} category={sim.category} />
          <AdSlot placement="simulator-after-results" />
        </div>
      </Container>

      <Container className="mt-20">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_220px]">
          <article className="max-w-[70ch] space-y-14">
            <EditorialSection id="resultats-explication" section={content.results} />
            <EditorialSection id="methode" section={content.method} />
            <EditorialSection id="exemple" section={content.example} />
            <EditorialSection id="limites" section={content.limits} />
            <EditorialSection id="conseils" section={content.tips} />
            <FaqSection id="faq" items={content.faq} />
            {content.sources?.length ? <SourcesList sources={content.sources} /> : null}
            <p className="text-sm text-muted-foreground">
              Page mise à jour le <time dateTime={sim.updatedAt}>{formatLongDate(sim.updatedAt)}</time>.{" "}
              <Link href="/a-propos" className="underline underline-offset-4 hover:text-foreground">
                Notre méthode
              </Link>
            </p>
          </article>
          <nav aria-label="Sur cette page" className="hidden lg:block">
            <div className="sticky top-24">
              <p className="text-sm font-semibold text-foreground">Sur cette page</p>
              <ul className="mt-3 space-y-2 border-l border-border text-sm">
                {TOC.map((t) => (
                  <li key={t.id}>
                    <a href={`#${t.id}`} className="-ml-px block border-l border-transparent pl-4 text-muted-foreground transition-colors hover:border-foreground hover:text-foreground">
                      {t.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </nav>
        </div>
      </Container>

      {related.length > 0 ? (
        <section aria-labelledby="complementaires" className="mt-20">
          <Container>
            <h2 id="complementaires" className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
              Simulateurs complémentaires
            </h2>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r) => (
                <li key={r.slug}>
                  <SimulatorCard simulator={r} fromSlug={sim.slug} />
                </li>
              ))}
            </ul>
          </Container>
        </section>
      ) : null}
    </>
  );
}
