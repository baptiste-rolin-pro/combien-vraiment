import type { SimulatorContent } from "@/types/simulator";

export const coutAbonnements: SimulatorContent = {
  intro:
    "Streaming, musique, forfait, salle de sport, stockage en ligne : pris un par un, les abonnements paraissent peu chers. Additionnez-les ici pour voir ce qu'ils coûtent vraiment sur 1, 5 et 10 ans, et combien vous économiseriez en résiliant ceux que vous utilisez peu.",
  disclaimer:
    "Estimation indicative fondée sur les montants saisis, sans évolution des tarifs. Les prix des abonnements augmentent souvent au fil du temps : les projections sur 5 et 10 ans sont donc plutôt prudentes.",
  results: {
    heading: "Comprendre vos résultats",
    paragraphs: [
      "Le total mensuel additionne vos abonnements actifs. Les abonnements payés une fois par an sont convertis en équivalent mensuel (montant annuel ÷ 12) pour être comparables.",
      "Les projections sur 5 et 10 ans montrent l'effet cumulé de ces petites sommes. Elles supposent des tarifs constants, alors qu'en pratique ils ont plutôt tendance à augmenter.",
      "Lorsque vous désactivez un abonnement, il sort des totaux et apparaît dans les économies potentielles : vous voyez immédiatement ce que représenterait sa résiliation.",
    ],
  },
  method: {
    heading: "Méthode de calcul",
    formulas: [
      "Équivalent mensuel = montant mensuel, ou montant annuel ÷ 12",
      "Total mensuel = somme des équivalents mensuels des abonnements actifs",
      "Total annuel = total mensuel × 12",
      "Coût sur 5 ans = total mensuel × 60 ; sur 10 ans = total mensuel × 120",
      "Économies potentielles = somme des équivalents mensuels des abonnements désactivés, sur la même durée",
    ],
    paragraphs: [
      "La liste que vous saisissez reste dans votre navigateur. Elle n'est envoyée nulle part, sauf si vous choisissez de générer un lien de partage, qui contient alors les noms et montants saisis.",
    ],
  },
  example: {
    heading: "Exemple concret",
    paragraphs: [
      "Un foyer paie un service de streaming vidéo (13,49 €), un service de musique (11,99 €), un forfait mobile (15,99 €), une box internet (32,99 €), une salle de sport (29,90 €), un second service vidéo (8,99 €) et un stockage en ligne payé 29,99 € par an.",
      "L'ensemble représente environ 115,85 € par mois, soit 1 390 € par an, 6 951 € sur 5 ans et 13 902 € sur 10 ans. Résilier le second service vidéo économiserait 108 € par an, soit environ 1 079 € sur 10 ans.",
    ],
  },
  limits: {
    heading: "Limites et hypothèses",
    list: [
      "Les hausses de tarifs ne sont pas projetées : les montants sur 10 ans sont un minimum probable.",
      "Les offres groupées (box et mobile, abonnements inclus dans un forfait) doivent être saisies une seule fois pour éviter les doublons.",
      "Les périodes d'essai gratuites et les promotions temporaires ne reflètent pas le coût durable de l'abonnement.",
      "Le coût d'opportunité (ce que ces sommes auraient rapporté si elles avaient été placées) n'est pas calculé ici ; le simulateur d'intérêts composés permet de l'estimer.",
    ],
  },
  tips: {
    heading: "Conseils pratiques",
    list: [
      "Parcourez vos trois derniers relevés bancaires pour retrouver tous les prélèvements récurrents, y compris ceux que vous aviez oubliés.",
      "Pour chaque abonnement, demandez-vous combien de fois vous l'avez utilisé le mois dernier.",
      "Alternez les services de streaming plutôt que de les cumuler : abonnez-vous à un seul à la fois.",
      "Passez à la facturation annuelle pour les services que vous êtes sûr de garder, souvent moins chère.",
      "Notez la date de fin des périodes d'essai dans votre agenda.",
    ],
  },
  faq: [
    {
      question: "Combien dépense-t-on en abonnements par mois ?",
      answer:
        "Cela varie énormément d'un foyer à l'autre selon le nombre de services souscrits. Dans notre exemple, sept abonnements courants représentent environ 116 € par mois, soit près de 1 400 € par an. Faites l'inventaire des vôtres pour obtenir votre propre total.",
    },
    {
      question: "Comment retrouver tous mes abonnements ?",
      answer:
        "Consultez vos relevés bancaires des trois derniers mois et repérez les prélèvements récurrents. Vérifiez aussi les abonnements gérés depuis votre smartphone (boutiques d'applications) et ceux facturés par votre opérateur.",
    },
    {
      question: "Mes données sont-elles enregistrées ?",
      answer:
        "Non. La liste reste dans votre navigateur. Vous pouvez choisir de la mémoriser sur cet appareil pour la retrouver plus tard, et l'effacer à tout moment. Rien n'est transmis à nos serveurs.",
    },
    {
      question: "Pourquoi calculer le coût sur 10 ans ?",
      answer:
        "Parce que c'est à cette échelle qu'un abonnement à 10 € par mois révèle son vrai poids : 1 200 € sur 10 ans. Cette mise en perspective aide à décider ce qui mérite vraiment d'être conservé.",
    },
  ],
};
