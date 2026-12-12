import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { Container, PageIntro } from "@/components/page-intro";
import { Prose } from "@/components/prose";

export const metadata: Metadata = {
  title: "À propos et méthode",
  description:
    "Qui sommes-nous, comment nos simulateurs sont construits, quelles conventions de calcul nous utilisons et pourquoi vos données restent sur votre appareil.",
  alternates: { canonical: "/a-propos" },
  openGraph: { url: "/a-propos" },
};

export default function AboutPage() {
  return (
    <Container className="py-10 sm:py-14">
      <Breadcrumbs items={[{ name: "À propos", href: "/a-propos" }]} />
      <div className="mt-8">
        <PageIntro title="À propos de Combien Vraiment ?">
          <p>Comprenez vos dépenses. Prenez de meilleures décisions.</p>
        </PageIntro>
      </div>
      <div className="mt-10">
        <Prose>
          <p>
            Combien Vraiment&nbsp;? propose des simulateurs gratuits pour chiffrer les décisions financières du quotidien :
            garder ou changer de voiture, se lancer en freelance, faire des heures supplémentaires, acheter ou louer son
            logement, épargner pour un projet. Notre objectif est de rendre ces calculs simples, visuels et compréhensibles
            sans connaissances financières.
          </p>

          <h2>Comment nos simulateurs sont construits</h2>
          <ul>
            <li>
              <strong>Des formules publiées.</strong> Chaque page détaille la méthode de calcul, les hypothèses retenues et
              les limites du modèle.
            </li>
            <li>
              <strong>Des paramètres modifiables.</strong> Les taux susceptibles d&apos;évoluer (cotisations, impôt,
              majorations) sont des champs que vous pouvez ajuster, avec des valeurs par défaut sourcées lorsqu&apos;elles
              correspondent à une règle officielle.
            </li>
            <li>
              <strong>Des calculs testés.</strong> Les fonctions de calcul sont séparées de l&apos;interface et vérifiées par
              des tests automatisés : cas courants, cas limites, valeurs nulles ou extrêmes.
            </li>
            <li>
              <strong>Une convention unique pour les intérêts.</strong> Les simulateurs d&apos;épargne capitalisent les
              intérêts chaque mois au taux mensuel équivalent au rendement annuel, avec des versements en fin de mois.
            </li>
          </ul>

          <h2>Vos données restent chez vous</h2>
          <p>
            Les calculs sont réalisés dans votre navigateur. Les valeurs que vous saisissez ne sont pas envoyées à nos
            serveurs. Vous pouvez choisir de mémoriser une simulation sur votre appareil, et l&apos;effacer à tout moment.
            Pour en savoir plus, consultez notre <Link href="/confidentialite">politique de confidentialité</Link>.
          </p>

          <h2>Des estimations, pas des conseils</h2>
          <p>
            Les résultats sont des estimations fondées sur les hypothèses que vous saisissez et sur des modèles simplifiés.
            Ils ne constituent pas un conseil financier, fiscal, juridique ou en investissement personnalisé. Pour une
            décision importante, rapprochez-vous d&apos;un professionnel : expert-comptable, conseiller en gestion de
            patrimoine, notaire ou courtier.
          </p>

          <h2>Un service gratuit</h2>
          <p>
            Le site est gratuit et sans inscription. À l&apos;avenir, il pourra être financé par de la publicité ou des
            partenariats. Si c&apos;est le cas, tout contenu sponsorisé sera clairement signalé et n&apos;influencera pas les
            calculs.
          </p>

          <h2>Une erreur, une suggestion ?</h2>
          <p>
            Si vous repérez une erreur de calcul ou une règle qui a changé, ou si vous souhaitez proposer un nouveau
            simulateur, écrivez-nous à l&apos;adresse indiquée dans les <Link href="/mentions-legales">mentions légales</Link>.
          </p>
        </Prose>
      </div>
    </Container>
  );
}
