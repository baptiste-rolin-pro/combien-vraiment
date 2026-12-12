import type { SimulatorContent } from "@/types/simulator";

export const coutVoiture: SimulatorContent = {
  intro:
    "Le prix d'achat n'est qu'une partie de l'addition. Ce simulateur additionne la décote, l'énergie, l'assurance, l'entretien, le stationnement et le crédit pour obtenir le coût réel de votre voiture par mois, par an et au kilomètre.",
  disclaimer:
    "Estimation indicative fondée sur vos hypothèses. La valeur de revente, la consommation réelle et le prix du carburant peuvent varier sensiblement. Ce résultat ne constitue pas un conseil financier personnalisé.",
  results: {
    heading: "Comprendre vos résultats",
    paragraphs: [
      "Le coût mensuel réel correspond à ce que la voiture vous coûte en moyenne chaque mois pendant toute la période de détention, y compris les dépenses que vous ne voyez pas sur votre relevé bancaire, comme la perte de valeur du véhicule.",
      "Le coût au kilomètre est l'indicateur le plus utile pour comparer deux véhicules, ou pour comparer la voiture à d'autres modes de transport : transports en commun, vélo, location ponctuelle ou autopartage.",
      "La répartition montre les postes sur lesquels vous avez le plus de marge de manœuvre. La décote dépend surtout du choix du véhicule et de la durée de détention ; l'énergie dépend du kilométrage et de la consommation.",
    ],
  },
  method: {
    heading: "Méthode de calcul",
    paragraphs: [
      "Le simulateur calcule un coût économique de possession. Le prix d'achat n'est pas compté en entier : seule la partie que vous ne récupérez pas à la revente, la décote, est une dépense. Si vous achetez à crédit, le capital emprunté sert à payer ce même prix d'achat ; il n'est donc pas ajouté une seconde fois. Seuls les intérêts du crédit s'ajoutent.",
    ],
    formulas: [
      "Décote = prix d'achat − valeur de revente",
      "Énergie par an = kilométrage annuel × consommation ÷ 100 × prix du carburant",
      "Frais annuels = énergie + assurance × 12 + entretien + stationnement × 12 + péages + autres dépenses",
      "Coût total = décote + intérêts du crédit + frais annuels × durée de détention",
      "Coût mensuel = coût total ÷ (durée × 12)",
      "Coût au kilomètre = coût total ÷ (kilométrage annuel × durée)",
    ],
    list: [
      "La projection dans le temps répartit la décote et les intérêts de façon linéaire. En réalité, une voiture perd davantage de valeur les premières années.",
      "Les dépenses annuelles sont supposées constantes sur toute la période, sans inflation.",
    ],
  },
  example: {
    heading: "Exemple concret",
    paragraphs: [
      "Prenons une voiture achetée 22 000 € et revendue 9 000 € après 6 ans. Elle parcourt 13 000 km par an avec une consommation de 6 L/100 km et un carburant à 1,75 €/L. L'assurance coûte 55 € par mois, l'entretien 700 € par an, les péages 120 € par an et les autres dépenses 250 € par an. Le crédit a coûté 1 800 € d'intérêts.",
      "La décote s'élève à 13 000 € et le carburant à 1 365 € par an. Sur 6 ans, le coût total atteint 33 370 €, soit environ 463 € par mois, 5 562 € par an et 0,43 € par kilomètre. La décote représente à elle seule 39 % du total, devant le carburant (25 %).",
    ],
  },
  limits: {
    heading: "Limites et hypothèses",
    list: [
      "La valeur de revente est une estimation : elle dépend du marché de l'occasion, de l'état du véhicule et de son kilométrage.",
      "Les réparations exceptionnelles, les sinistres non couverts et les amendes ne sont pas prévisibles et ne sont comptés que si vous les incluez dans « Autres dépenses ».",
      "Le coût d'opportunité de l'argent immobilisé dans le véhicule (ce qu'il aurait pu rapporter s'il avait été placé) n'est pas pris en compte.",
      "Pour une location avec option d'achat ou une location longue durée, additionnez plutôt les loyers, l'apport et les frais : le raisonnement par la décote ne s'applique pas.",
    ],
  },
  tips: {
    heading: "Conseils pratiques",
    list: [
      "Conserver plus longtemps une voiture fiable réduit fortement le coût mensuel, car la décote ralentit avec l'âge.",
      "Comparez le coût au kilomètre à celui des alternatives pour vos trajets réguliers : abonnement de transport, vélo électrique, covoiturage.",
      "Faites jouer la concurrence sur l'assurance chaque année, c'est souvent le poste le plus facile à réduire.",
      "Avant d'acheter, regardez les prix de revente des modèles équivalents âgés de 4 à 6 ans pour estimer la décote réelle.",
    ],
  },
  faq: [
    {
      question: "Combien coûte une voiture par mois en moyenne ?",
      answer:
        "Il n'existe pas de moyenne pertinente : le coût varie du simple au triple selon le véhicule, le kilométrage et la durée de détention. Pour une voiture achetée environ 22 000 €, gardée 6 ans et roulant 13 000 km par an, le coût réel tourne autour de 450 à 500 € par mois une fois la décote, le carburant, l'assurance et l'entretien additionnés. Utilisez le simulateur avec vos propres chiffres.",
    },
    {
      question: "Pourquoi le prix d'achat n'est-il pas compté en entier ?",
      answer:
        "Parce que vous en récupérez une partie à la revente. La seule perte réelle est la différence entre le prix d'achat et le prix de revente, appelée décote. Compter le prix d'achat en entier surestimerait le coût de la voiture.",
    },
    {
      question: "Si j'achète à crédit, dois-je ajouter les mensualités ?",
      answer:
        "Non. Les mensualités remboursent le capital emprunté, qui correspond au prix d'achat déjà pris en compte via la décote, plus les intérêts. Seul le coût total des intérêts, indiqué dans votre offre de prêt, doit être ajouté. C'est ce que fait le simulateur.",
    },
    {
      question: "Comment calculer le coût d'une voiture électrique ?",
      answer:
        "Indiquez la consommation en kWh aux 100 km à la place des litres, et le prix moyen du kWh à la place du prix du carburant. Si vous rechargez à la fois à domicile et sur bornes publiques, utilisez un prix moyen pondéré selon la part de chaque mode de recharge.",
    },
    {
      question: "Comment estimer la valeur de revente de ma voiture ?",
      answer:
        "Consultez les annonces de modèles équivalents (même version, même âge, kilométrage proche) sur les sites de petites annonces, ou les cotes publiées par les sites spécialisés. Retenez une valeur prudente : les prix affichés dans les annonces sont souvent supérieurs aux prix de vente réels.",
    },
  ],
};
