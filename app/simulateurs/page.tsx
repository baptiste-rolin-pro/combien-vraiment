import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { CatalogBrowser } from "@/components/catalog-browser";
import { JsonLd } from "@/components/json-ld";
import { Container, PageIntro } from "@/components/page-intro";
import { simulators } from "@/data/simulators";
import { absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Tous les simulateurs gratuits",
  description:
    "Le catalogue complet des simulateurs Combien Vraiment ? : automobile, travail, épargne, immobilier, entrepreneuriat et dépenses du quotidien.",
  alternates: { canonical: "/simulateurs" },
  openGraph: { url: "/simulateurs" },
};

export default function SimulatorsPage() {
  return (
    <Container className="py-10 sm:py-14">
      <Breadcrumbs items={[{ name: "Simulateurs", href: "/simulateurs" }]} />
      <div className="mt-8">
        <PageIntro title="Tous les simulateurs">
          <p>
            {simulators.length} simulateurs gratuits pour chiffrer vos décisions du quotidien. Chaque calcul est réalisé dans
            votre navigateur, avec des formules détaillées sur chaque page.
          </p>
        </PageIntro>
      </div>
      <div className="mt-10">
        <CatalogBrowser />
      </div>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Simulateurs Combien Vraiment ?",
          itemListElement: simulators.map((s, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: s.shortTitle,
            url: absoluteUrl(`/simulateurs/${s.slug}`),
          })),
        }}
      />
    </Container>
  );
}
