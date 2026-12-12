import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { Container, PageIntro } from "@/components/page-intro";
import { SimulatorCard } from "@/components/simulator-card";
import { Icon } from "@/components/ui/icon";
import { categories, getCategory } from "@/data/categories";
import { getSimulatorsByCategory } from "@/data/simulators";
import { absoluteUrl } from "@/lib/site";

/** Toute adresse absente du registre renvoie une vraie erreur 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return categories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/categories/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const cat = getCategory(slug);
  if (!cat) return {};
  const url = `/categories/${cat.slug}`;
  return {
    // Titre sans suffixe de marque pour rester sous ~60 caractères dans les résultats de recherche.
    title: { absolute: cat.metaTitle },
    description: cat.metaDescription,
    alternates: { canonical: url },
    openGraph: { url, title: cat.metaTitle, description: cat.metaDescription },
  };
}

export default async function CategoryPage({ params }: PageProps<"/categories/[slug]">) {
  const { slug } = await params;
  const cat = getCategory(slug);
  if (!cat) notFound();
  const sims = getSimulatorsByCategory(cat.slug);
  const others = categories.filter((c) => c.slug !== cat.slug);

  return (
    <Container className="py-10 sm:py-14">
      <Breadcrumbs
        items={[
          { name: "Simulateurs", href: "/simulateurs" },
          { name: cat.name, href: `/categories/${cat.slug}` },
        ]}
      />
      <div className="mt-8">
        <PageIntro
          title={`Simulateurs : ${cat.name.toLowerCase()}`}
          eyebrow={
            <span className="flex size-11 items-center justify-center rounded-xl bg-primary-soft text-primary-text">
              <Icon name={cat.icon} className="size-5" />
            </span>
          }
        >
          {cat.intro.map((p) => (
            <p key={p.slice(0, 30)}>{p}</p>
          ))}
        </PageIntro>
      </div>

      <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {sims.map((s) => (
          <li key={s.slug}>
            <SimulatorCard simulator={s} headingLevel="h2" />
          </li>
        ))}
      </ul>

      <section aria-labelledby="autres-categories" className="mt-20">
        <h2 id="autres-categories" className="text-lg font-semibold tracking-tight text-foreground">
          Autres thèmes
        </h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {others.map((c) => (
            <li key={c.slug}>
              <Link
                href={`/categories/${c.slug}`}
                className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-sm text-foreground transition-colors hover:border-primary/40"
              >
                <Icon name={c.icon} className="size-4 text-primary-text" />
                {c.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: cat.metaTitle,
          description: cat.metaDescription,
          url: absoluteUrl(`/categories/${cat.slug}`),
          inLanguage: "fr-FR",
          hasPart: sims.map((s) => ({ "@type": "WebApplication", name: s.shortTitle, url: absoluteUrl(`/simulateurs/${s.slug}`) })),
        }}
      />
    </Container>
  );
}
