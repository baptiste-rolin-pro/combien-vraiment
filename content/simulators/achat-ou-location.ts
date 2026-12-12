import type { SimulatorContent } from "@/types/simulator";

export const achatOuLocation: SimulatorContent = {
  intro:
    "Acheter sa résidence principale n'est pas toujours plus rentable que louer, et l'inverse non plus. Ce simulateur compare le patrimoine que vous constituez dans chaque scénario, à budget mensuel égal, en tenant compte du crédit, des frais d'acquisition et du placement de l'épargne.",
  disclaimer:
    "Simulation indicative qui repose entièrement sur vos hypothèses d'évolution des prix, des loyers et des rendements, par nature incertaines. Elle ne constitue ni une offre de crédit ni un conseil en investissement. Faites établir une simulation de prêt par un établissement bancaire ou un courtier.",
  results: {
    heading: "Comprendre vos résultats",
    paragraphs: [
      "Le patrimoine net du propriétaire est la valeur estimée du logement, moins le capital restant à rembourser et les éventuels frais de revente, plus l'épargne qu'il a pu placer. Celui du locataire est l'épargne accumulée : son apport placé dès le départ, augmenté chaque mois de la différence lorsque louer coûte moins cher qu'acheter.",
      "Le point d'équilibre est la durée à partir de laquelle l'achat reste durablement devant la location. Avant ce point, les frais de notaire et les intérêts du début de prêt pèsent plus lourd que le capital constitué.",
      "Les coûts non récupérables regroupent ce qui est définitivement dépensé : loyers d'un côté ; intérêts, assurance, frais de notaire, taxe foncière, charges et frais de revente de l'autre.",
    ],
  },
  method: {
    heading: "Méthode de calcul",
    paragraphs: [
      "La simulation est réalisée mois par mois. Les deux ménages disposent de la même somme au départ, l'apport, et consacrent chaque mois le même budget au logement : celui qui dépense le moins place la différence au rendement alternatif.",
    ],
    formulas: [
      "Montant emprunté = prix + frais de notaire − apport",
      "Mensualité = capital × t ÷ (1 − (1 + t)^−n), avec t = taux annuel ÷ 12 et n = nombre de mois",
      "Assurance mensuelle = capital emprunté × taux d'assurance ÷ 12",
      "Coût mensuel du propriétaire = mensualité + assurance + taxe foncière ÷ 12 + charges ÷ 12",
      "Patrimoine du propriétaire = valeur du bien × (1 − frais de revente) − capital restant dû + épargne placée",
      "Patrimoine du locataire = apport placé + différences mensuelles placées, capitalisés au taux mensuel équivalent",
    ],
    list: [
      "Le loyer, la taxe foncière et les charges sont revalorisés une fois par an.",
      "La valeur du bien évolue chaque mois au rythme annuel choisi.",
      "Le rendement de l'épargne est appliqué au taux mensuel équivalent (actuariel) au taux annuel indiqué.",
    ],
  },
  example: {
    heading: "Exemple concret",
    paragraphs: [
      "Un ménage hésite entre acheter un appartement à 280 000 € et louer un logement équivalent 1 050 € par mois. Il dispose de 45 000 € d'apport. Les frais de notaire (7,5 %) s'élèvent à 21 000 € ; il emprunte donc 256 000 € sur 25 ans à 3,3 %, soit une mensualité de 1 254 € plus 53 € d'assurance. Avec la taxe foncière et les charges, l'achat coûte environ 1 583 € par mois au départ.",
      "Avec une hausse annuelle de 1,5 % des prix et des loyers et un rendement de l'épargne de 3 %, l'achat rattrape la location au bout de 6 ans. Après 15 ans, le patrimoine net atteint environ 222 000 € en achetant contre 175 000 € en louant, soit un écart d'environ 47 000 € en faveur de l'achat. Sur 5 ans seulement, c'est la location qui ressort devant, d'environ 3 800 €.",
    ],
  },
  limits: {
    heading: "Limites et hypothèses",
    list: [
      "Personne ne connaît l'évolution future des prix immobiliers, des loyers ou des marchés financiers : testez des scénarios pessimistes.",
      "La fiscalité de l'épargne, le prêt à taux zéro, les aides locales et les frais de garantie du prêt ne sont pas modélisés.",
      "Les gros travaux imprévus et les frais de déménagement ne sont pris en compte que si vous les intégrez aux charges.",
      "Le simulateur suppose que le locataire place réellement la différence chaque mois, avec discipline.",
      "Les dimensions non financières (stabilité, liberté de déménager, choix de l'aménagement) ne sont pas mesurées.",
    ],
  },
  tips: {
    heading: "Conseils pratiques",
    list: [
      "Estimez honnêtement combien de temps vous resterez dans le logement : c'est souvent le critère décisif.",
      "Faites varier l'évolution des prix de −2 % à +3 % par an pour voir à quel point la conclusion est robuste.",
      "Comparez des logements réellement équivalents (surface, quartier, état) entre l'achat et la location.",
      "Faites jouer la concurrence sur l'assurance emprunteur : la délégation d'assurance peut réduire nettement son coût.",
    ],
  },
  faq: [
    {
      question: "Vaut-il mieux acheter ou louer sa résidence principale ?",
      answer:
        "Cela dépend de la durée pendant laquelle vous resterez dans le logement, du rapport entre le prix d'achat et le loyer, des taux d'intérêt, de l'évolution des prix et de ce que vous feriez de votre épargne. Sur une courte durée, les frais d'acquisition pénalisent souvent l'achat. Aucun des deux choix n'est meilleur dans tous les cas.",
    },
    {
      question: "Au bout de combien de temps l'achat devient-il rentable ?",
      answer:
        "Il n'existe pas de durée universelle. Dans notre exemple à 280 000 €, le point d'équilibre est atteint au bout de 6 ans, mais il peut être bien plus court ou plus long selon les prix, les loyers et les taux. Le simulateur calcule ce point avec vos hypothèses.",
    },
    {
      question: "Pourquoi compare-t-on à budget égal ?",
      answer:
        "Parce que comparer une mensualité à un loyer ne suffit pas. Si louer coûte moins cher chaque mois, le locataire peut épargner la différence et la placer. Comparer les patrimoines à budget égal permet une comparaison équitable.",
    },
    {
      question: "Les frais de notaire sont-ils perdus ?",
      answer:
        "Oui, ils ne sont pas récupérés à la revente. Ils représentent environ 7 à 8 % du prix dans l'ancien et 2 à 3 % dans le neuf, essentiellement des droits et taxes reversés à l'État. C'est l'une des raisons pour lesquelles acheter pour une courte durée est rarement avantageux.",
    },
    {
      question: "Quel rendement retenir pour l'épargne du locataire ?",
      answer:
        "Retenez un rendement net de frais et d'impôts cohérent avec le placement réellement envisagé, et sans optimisme excessif. Le rendement d'un livret réglementé, d'un fonds en euros ou d'un portefeuille diversifié n'est pas le même, et seul le premier est garanti.",
    },
  ],
  sources: [
    {
      label: "Frais payés au notaire lors d'un achat immobilier (impots.gouv.fr)",
      url: "https://www.impots.gouv.fr/particulier/questions/jachete-un-bien-immobilier-quaurai-je-payer-comme-frais-au-notaire",
    },
    {
      label: "Droits de mutation et frais d'acquisition (notaires.fr)",
      url: "https://www.notaires.fr/fr/droits-de-mutation-frais-d%E2%80%99acte-de-vente-ou-%C2%AB-frais-de-notaire-%C2%BB",
    },
  ],
};
