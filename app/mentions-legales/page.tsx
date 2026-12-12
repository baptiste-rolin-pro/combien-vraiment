import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { Container, PageIntro } from "@/components/page-intro";
import { Prose } from "@/components/prose";

export const metadata: Metadata = {
  title: "Mentions légales",
  description: "Mentions légales du site Combien Vraiment ? : éditeur, hébergeur, propriété intellectuelle et responsabilité.",
  alternates: { canonical: "/mentions-legales" },
  openGraph: { url: "/mentions-legales" },
};

export default function LegalPage() {
  return (
    <Container className="py-10 sm:py-14">
      <Breadcrumbs items={[{ name: "Mentions légales", href: "/mentions-legales" }]} />
      <div className="mt-8">
        <PageIntro title="Mentions légales" />
      </div>
      <div className="mt-10">
        <Prose>
          <p>
            Conformément à la loi n° 2004-575 du 21 juin 2004 pour la confiance dans l&apos;économie numérique (LCEN),
            les informations suivantes sont portées à la connaissance des utilisateurs du site.
          </p>

          <h2>Éditeur du site</h2>
          <p>
            Ce site est édité par un particulier, à titre non professionnel. Comme le permet la loi pour la confiance dans
            l&apos;économie numérique, l&apos;éditeur a choisi de ne pas rendre publics ses nom et adresse. Il est
            identifié auprès de l&apos;hébergeur indiqué ci-dessous, qui peut transmettre ces éléments à l&apos;autorité
            judiciaire sur demande.
          </p>
          <p>
            Contact : <a href="mailto:baptiste.rolin.pro@gmail.com">baptiste.rolin.pro@gmail.com</a>
          </p>

          <h2>Hébergement</h2>
          <p>
            Le site est hébergé par Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis. Site web :{" "}
            <a href="https://vercel.com" rel="noopener">vercel.com</a>.
          </p>

          <h2>Propriété intellectuelle</h2>
          <p>
            Les textes, la structure du site, les interfaces des simulateurs et les éléments graphiques sont la propriété de
            l&apos;éditeur, sauf mention contraire. Toute reproduction substantielle sans autorisation est interdite.
          </p>

          <h2>Responsabilité</h2>
          <p>
            Les simulateurs fournissent des estimations indicatives fondées sur les données saisies par l&apos;utilisateur
            et sur des modèles simplifiés. Ils ne constituent pas un conseil financier, fiscal, juridique ou en
            investissement personnalisé. Malgré le soin apporté aux calculs et à la mise à jour des paramètres, des erreurs
            ou des évolutions réglementaires peuvent survenir. L&apos;éditeur ne saurait être tenu responsable des décisions
            prises sur la base de ces résultats.
          </p>

          <h2>Liens externes</h2>
          <p>
            Les pages du site peuvent renvoyer vers des sources officielles ou des sites tiers. L&apos;éditeur n&apos;exerce
            aucun contrôle sur leur contenu.
          </p>

          <h2>Données personnelles</h2>
          <p>
            Le traitement des données est décrit dans la <a href="/confidentialite">politique de confidentialité</a>.
          </p>
        </Prose>
      </div>
    </Container>
  );
}
