import type { SimulatorContent } from "@/types/simulator";

export const salaireFreelance: SimulatorContent = {
  intro:
    "Avant de quitter un CDI, il faut savoir combien facturer pour vivre de son activité. Indiquez le revenu net que vous visez : le simulateur calcule le chiffre d'affaires et le tarif journalier minimum, après cotisations, impôt et charges professionnelles.",
  disclaimer:
    "Modèle simplifié : il ne reproduit pas l'intégralité de la fiscalité française (barème progressif, abattements, plafonds, CFE, TVA, protection sociale complémentaire). Les taux sont modifiables et doivent être vérifiés pour votre situation, idéalement avec un expert-comptable. Ce résultat ne constitue pas un conseil fiscal ou juridique.",
  results: {
    heading: "Comprendre vos résultats",
    paragraphs: [
      "Le chiffre d'affaires annuel nécessaire est la somme à facturer, hors TVA, pour couvrir vos charges professionnelles, vos cotisations sociales, votre impôt et vous verser le revenu net choisi pendant 12 mois.",
      "Le tarif journalier minimum (TJM) répartit ce chiffre d'affaires sur les seuls jours réellement facturés. C'est le prix plancher en dessous duquel l'objectif de revenu n'est pas atteint.",
      "L'objectif avec marge de sécurité ajoute un coussin pour absorber les périodes sans mission, les retards de paiement et l'absence de congés payés et d'assurance chômage salariale.",
    ],
  },
  method: {
    heading: "Méthode de calcul",
    paragraphs: [
      "Deux bases de calcul sont proposées. En micro-entreprise, les cotisations sociales et, si vous avez opté pour le versement libératoire, l'impôt sur le revenu sont des pourcentages du chiffre d'affaires encaissé. Au régime réel ou en société, ils dépendent du bénéfice, c'est-à-dire du chiffre d'affaires diminué des charges.",
    ],
    formulas: [
      "Micro-entreprise : CA annuel = (revenu net × 12 + charges × 12) ÷ (1 − taux de cotisations − taux d'imposition)",
      "Régime réel : CA annuel = revenu net × 12 ÷ ((1 − taux de cotisations) × (1 − taux d'imposition)) + charges × 12",
      "Jours facturables par an = jours facturables par mois × mois travaillés",
      "TJM minimum = CA annuel ÷ jours facturables par an",
      "Objectif avec marge = CA annuel × (1 + marge de sécurité)",
    ],
    list: [
      "Le revenu cible est perçu sur 12 mois et les charges courent toute l'année, même pendant les mois non facturés.",
      "Au régime réel, l'impôt est calculé sur le bénéfice après cotisations, avec un taux effectif unique.",
    ],
  },
  example: {
    heading: "Exemple concret",
    paragraphs: [
      "Une consultante souhaite se verser 3 000 € nets par mois. En micro-entreprise pour une activité libérale relevant de la Sécurité sociale des indépendants, elle retient 25,6 % de cotisations et 2,2 % de versement libératoire. Ses charges professionnelles s'élèvent à 250 € par mois. Elle prévoit de facturer 16 jours par mois pendant 11 mois, soit 176 jours par an.",
      "Elle doit réaliser environ 54 017 € de chiffre d'affaires par an, soit 4 501 € par mois en moyenne, avec un tarif journalier minimum de 307 €. En ajoutant une marge de sécurité de 15 %, son objectif passe à 62 119 € par an et à 353 € par jour.",
    ],
  },
  limits: {
    heading: "Limites et hypothèses",
    list: [
      "Le taux d'imposition est un taux effectif unique : l'impôt réel dépend du barème progressif, de la composition du foyer et des autres revenus.",
      "Les montants s'entendent hors TVA. Au-delà du seuil de franchise, la TVA facturée est reversée à l'État et ne constitue pas un revenu.",
      "La cotisation foncière des entreprises (CFE), les contributions à la formation professionnelle et les protections complémentaires (prévoyance, mutuelle, retraite) sont à inclure dans les charges professionnelles.",
      "Le régime micro est soumis à un plafond de chiffre d'affaires : 83 600 € par an pour les prestations de services en 2026.",
      "Les aides au démarrage, comme l'ACRE, réduisent temporairement les cotisations et ne sont pas modélisées.",
    ],
  },
  tips: {
    heading: "Conseils pratiques",
    list: [
      "Restez prudent sur le nombre de jours facturables : la prospection, l'administratif, la formation et les congés réduisent fortement le temps vendable.",
      "Constituez une trésorerie de plusieurs mois de charges et de revenu avant de démissionner.",
      "Comparez votre TJM aux tarifs pratiqués dans votre métier et votre région, et ajustez votre positionnement si l'écart est important.",
      "Vérifiez chaque année les taux de cotisations publiés par l'Urssaf : ils évoluent.",
    ],
  },
  faq: [
    {
      question: "Quel chiffre d'affaires pour gagner 3 000 € nets par mois en freelance ?",
      answer:
        "En micro-entreprise pour une activité libérale, avec 25,6 % de cotisations, 2,2 % de versement libératoire et 250 € de charges mensuelles, il faut environ 54 000 € de chiffre d'affaires annuel. Le résultat change fortement selon votre statut, vos charges et votre taux d'imposition : renseignez vos propres valeurs dans le simulateur.",
    },
    {
      question: "Comment calculer son TJM ?",
      answer:
        "Divisez le chiffre d'affaires annuel nécessaire par le nombre de jours que vous facturerez réellement dans l'année. Pour 54 000 € et 176 jours facturés, le TJM minimum est d'environ 307 €. Ajoutez ensuite une marge de sécurité pour les imprévus.",
    },
    {
      question: "Pourquoi le TJM d'un freelance paraît-il si élevé par rapport à un salaire ?",
      answer:
        "Parce qu'un indépendant ne facture qu'une partie de ses jours de travail et qu'il paie lui-même ses cotisations, ses congés, ses périodes sans mission, son matériel et sa protection sociale. Diviser un salaire par 22 jours ne permet pas une comparaison juste.",
    },
    {
      question: "Quel taux de cotisations retenir en micro-entreprise ?",
      answer:
        "Il dépend de l'activité. Selon economie.gouv.fr, il est de 25,6 % en 2026 pour les prestations de services libérales relevant de la Sécurité sociale des indépendants, de 21,2 % pour les prestations commerciales ou artisanales, et de 12,3 % pour la vente de marchandises. Vérifiez le taux qui vous concerne sur le site de l'Urssaf.",
    },
    {
      question: "Le simulateur tient-il compte de la TVA ?",
      answer:
        "Non : tous les montants sont hors TVA. Si vous êtes redevable de la TVA, vous la facturez en plus à vos clients et la reversez à l'État ; elle ne modifie pas votre revenu.",
    },
  ],
  sources: [
    {
      label: "Micro-entreprise : montant des cotisations sociales (economie.gouv.fr)",
      url: "https://www.economie.gouv.fr/entreprises/micro-entreprise-auto-entreprise-charges-sociales",
    },
    {
      label: "Cotisations sociales d'un micro-entrepreneur (entreprendre.service-public.gouv.fr)",
      url: "https://entreprendre.service-public.gouv.fr/vosdroits/F36232",
    },
  ],
};
