import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { ClearLocalData } from "@/components/clear-local-data";
import { Container, PageIntro } from "@/components/page-intro";
import { Prose } from "@/components/prose";
import { formatLongDate } from "@/lib/utils/format";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Politique de confidentialité",
  description:
    "Vos calculs restent sur votre appareil : aucune donnée financière collectée, mesure d'audience uniquement avec votre accord. Détails et effacement des données.",
  alternates: { canonical: "/confidentialite" },
  openGraph: { url: "/confidentialite" },
};

export default function PrivacyPage() {
  return (
    <Container className="py-10 sm:py-14">
      <Breadcrumbs items={[{ name: "Confidentialité", href: "/confidentialite" }]} />
      <div className="mt-8">
        <PageIntro title="Politique de confidentialité">
          <p>En bref : vos calculs restent sur votre appareil. Nous ne collectons aucune donnée financière.</p>
        </PageIntro>
      </div>
      <div className="mt-10">
        <Prose>
          <h2>Les données que vous saisissez</h2>
          <p>
            Tous les calculs sont effectués dans votre navigateur. Les montants, salaires, revenus et autres valeurs que
            vous saisissez dans les simulateurs ne sont <strong>jamais envoyés</strong> à nos serveurs ni à un outil de
            mesure d&apos;audience.
          </p>

          <h2>La sauvegarde sur votre appareil</h2>
          <p>
            Si vous activez l&apos;option « Mémoriser sur cet appareil », les paramètres de la simulation sont enregistrés
            dans le stockage local (localStorage) de votre navigateur, et nulle part ailleurs. Ils ne sont pas accessibles
            depuis un autre appareil. Vous pouvez les supprimer à tout moment, simulateur par simulateur ou en une fois
            ci-dessous.
          </p>
          <ClearLocalData />

          <h2>Les liens de partage</h2>
          <p>
            Le bouton « Partager » génère un lien qui contient, dans l&apos;adresse, les valeurs saisies dans le simulateur.
            Ce lien n&apos;est créé que si vous le demandez. Toute personne qui l&apos;ouvre voit ces valeurs : ne le
            partagez qu&apos;avec des personnes de confiance.
          </p>

          <h2>La mesure d&apos;audience</h2>
          <p>
            Le site peut utiliser Google Analytics 4 pour mesurer sa fréquentation. Cet outil n&apos;est chargé
            qu&apos;après votre accord explicite via le bandeau prévu à cet effet ; en l&apos;absence de choix ou en cas de
            refus, aucun traceur de mesure d&apos;audience n&apos;est déposé. Lorsque vous l&apos;acceptez, seuls des
            événements d&apos;usage anonymes sont transmis (page consultée, simulateur ouvert, bouton utilisé), sans aucune
            valeur saisie. Vous pouvez modifier votre choix à tout moment via le lien « Gérer les cookies » en bas de page,
            lorsqu&apos;il est affiché.
          </p>

          <h2>Hébergement et journaux techniques</h2>
          <p>
            Comme tout site web, l&apos;hébergeur peut conserver des journaux techniques (adresse IP, date, page demandée)
            pour assurer la sécurité et le bon fonctionnement du service. Ces journaux ne contiennent aucune donnée saisie
            dans les simulateurs. Le site est hébergé par Vercel Inc. (États-Unis), qui conserve ces journaux selon sa propre{" "}
            <a href="https://vercel.com/legal/privacy-notice" rel="noopener">politique de confidentialité</a>.
          </p>

          <h2>Vos droits</h2>
          <p>
            Conformément au règlement général sur la protection des données (RGPD), vous disposez de droits d&apos;accès,
            de rectification, d&apos;effacement et d&apos;opposition. Pour les exercer, contactez :{" "}
            <a href="mailto:baptiste.rolin.pro@gmail.com">baptiste.rolin.pro@gmail.com</a>. Vous pouvez également introduire une réclamation
            auprès de la CNIL (cnil.fr).
          </p>

          <p className="text-sm text-muted-foreground">
            Dernière mise à jour : {formatLongDate(siteConfig.updatedAt)}.
          </p>
        </Prose>
      </div>
    </Container>
  );
}
