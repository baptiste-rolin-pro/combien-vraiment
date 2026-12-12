import type { SimulatorContent } from "@/types/simulator";

export const heuresSupplementaires: SimulatorContent = {
  intro:
    "Les heures supplémentaires sont mieux payées que les heures normales, mais de combien exactement ? Ce simulateur calcule votre taux horaire, le montant brut et net de vos heures sup avec les majorations de 25 % et 50 %, et leur gain sur un an.",
  disclaimer:
    "Estimation indicative pour un salarié du secteur privé à temps plein. Les taux de majoration, le contingent et les modalités de paiement peuvent être fixés par un accord collectif. Le montant net dépend de votre statut et de vos cotisations réelles : référez-vous à votre bulletin de paie.",
  results: {
    heading: "Comprendre vos résultats",
    paragraphs: [
      "Le taux horaire brut est calculé à partir de votre salaire de référence. Si votre contrat prévoit plus de 35 heures par semaine, ce salaire rémunère déjà des heures supplémentaires majorées : elles sont prises en compte pour retrouver le vrai taux horaire de base.",
      "Le montant net estimé est un net avant prélèvement à la source. Il tient compte de la réduction de cotisations salariales dont bénéficient les heures supplémentaires.",
      "Le gain annuel n'a de sens que si vous effectuez ces heures de façon régulière. Ajustez le nombre de mois concernés dans les paramètres avancés.",
    ],
  },
  method: {
    heading: "Méthode de calcul",
    paragraphs: [
      "À défaut d'accord collectif, chacune des 8 premières heures supplémentaires d'une semaine (de la 36e à la 43e heure) est majorée de 25 %, et les suivantes de 50 %. Le simulateur distingue les heures déjà comprises dans votre contrat des heures que vous ajoutez.",
    ],
    formulas: [
      "Heures équivalentes par semaine = min(durée, 35) + heures de la 36e à la 43e × 1,25 + heures au-delà de 43 × 1,50",
      "Taux horaire brut = salaire brut ÷ (heures équivalentes × 52 ÷ 12)",
      "Montant brut des heures sup = taux horaire × (heures à 25 % × 1,25 + heures à 50 % × 1,50)",
      "Net des heures sup ≈ brut × (coefficient brut/net + réduction de cotisations de 11,31 %), plafonné à 100 %",
      "Gain annuel = net des heures sup × nombre de mois concernés",
    ],
    list: [
      "En répartition automatique, les heures du mois sont réparties uniformément sur les semaines (52 ÷ 12 semaines par mois).",
      "Les heures structurelles d'un contrat à 39 h occupent déjà 4 des 8 heures majorées à 25 % : les heures ajoutées au-delà basculent plus vite à 50 %.",
    ],
  },
  example: {
    heading: "Exemple concret",
    paragraphs: [
      "Un salarié à 35 h payé 2 200 € brut par mois effectue 12 heures supplémentaires dans le mois. Son taux horaire brut est de 14,51 € (2 200 € ÷ 151,67 heures). Ses 12 heures sont toutes majorées à 25 %, soit 217,58 € brut.",
      "Avec un coefficient brut/net de 0,78 et la réduction de cotisations de 11,31 %, il conserve environ 89 % du brut sur ces heures, soit 194,32 € nets. Si ce rythme se répète 11 mois par an, le gain atteint environ 2 138 € nets sur l'année.",
      "Pour un contrat à 39 h payé 2 450 € brut, le taux horaire de base est de 14,13 €, car le salaire inclut déjà 17,33 heures supplémentaires majorées par mois.",
    ],
  },
  limits: {
    heading: "Limites et hypothèses",
    list: [
      "Le coefficient brut/net est une moyenne : vos cotisations réelles dépendent de votre statut (cadre ou non), de votre mutuelle et de votre convention collective.",
      "Les heures supplémentaires sont décomptées par semaine civile. Une répartition inégale entre les semaines peut modifier le nombre d'heures majorées à 50 %.",
      "Les salariés au forfait jours, les cadres dirigeants et les salariés à temps partiel (heures complémentaires) relèvent de règles différentes.",
      "Le repos compensateur de remplacement, qui peut remplacer tout ou partie du paiement, n'est pas modélisé.",
    ],
  },
  tips: {
    heading: "Conseils pratiques",
    list: [
      "Vérifiez votre convention collective : elle peut prévoir des taux de majoration différents, sans descendre sous 10 %.",
      "Contrôlez la ligne « réduction de cotisations salariales heures supplémentaires » sur votre bulletin de paie.",
      "Au-delà du contingent annuel (220 heures par défaut), vous avez droit à une contrepartie obligatoire en repos.",
      "Les heures supplémentaires sont exonérées d'impôt sur le revenu dans la limite de 7 500 € nets par an : au-delà, la part excédentaire est imposable.",
    ],
  },
  faq: [
    {
      question: "Comment sont majorées les heures supplémentaires ?",
      answer:
        "À défaut d'accord collectif, les 8 premières heures supplémentaires de la semaine (de la 36e à la 43e heure) sont majorées de 25 %, et les heures suivantes de 50 %. Un accord d'entreprise ou de branche peut prévoir d'autres taux, avec un minimum de 10 %.",
    },
    {
      question: "Combien rapporte une heure supplémentaire en net ?",
      answer:
        "Pour un salaire de 2 200 € brut à 35 h, une heure majorée à 25 % représente 18,13 € brut, soit environ 16,19 € nets avant impôt en tenant compte de la réduction de cotisations salariales. Le simulateur fait le calcul avec votre salaire.",
    },
    {
      question: "Les heures supplémentaires sont-elles imposables ?",
      answer:
        "Elles sont exonérées d'impôt sur le revenu dans la limite de 7 500 € nets par an et par salarié. La part qui dépasse ce plafond est imposable. Elles bénéficient en outre d'une réduction des cotisations salariales d'assurance vieillesse, dans la limite de 11,31 %.",
    },
    {
      question: "Mon contrat est à 39 heures : comment sont payées les heures en plus ?",
      answer:
        "Votre salaire mensuel inclut déjà 4 heures supplémentaires par semaine, majorées à 25 %. Les heures que vous ajoutez au-delà de 39 h prennent la majoration de 25 % jusqu'à la 43e heure, puis 50 %. Le simulateur recalcule le taux horaire de base en conséquence.",
    },
    {
      question: "Combien d'heures supplémentaires peut-on faire par an ?",
      answer:
        "À défaut d'accord collectif, le contingent annuel est de 220 heures par salarié. Des heures peuvent être effectuées au-delà, mais elles ouvrent droit à une contrepartie obligatoire en repos. Les durées maximales de travail (10 heures par jour, 48 heures par semaine) s'appliquent en toutes circonstances.",
    },
  ],
  sources: [
    { label: "Article L3121-36 du Code du travail (code.travail.gouv.fr)", url: "https://code.travail.gouv.fr/code-du-travail/l3121-36" },
    {
      label: "Heures supplémentaires d'un salarié du secteur privé (fiche service-public.fr)",
      url: "https://code.travail.gouv.fr/fiche-service-public/heures-supplementaires-dun-salarie-du-secteur-prive",
    },
    {
      label: "Heures supplémentaires des salariés du privé (economie.gouv.fr)",
      url: "https://www.economie.gouv.fr/entreprises/heures-supplementaires-salaries-prive",
    },
  ],
};
