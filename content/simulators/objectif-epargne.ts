import type { SimulatorContent } from "@/types/simulator";

export const objectifEpargne: SimulatorContent = {
  intro:
    "Apport immobilier, voiture, voyage ou épargne de précaution : fixez votre objectif et découvrez combien mettre de côté chaque mois, ou en combien de temps vous l'atteindrez avec un versement donné.",
  disclaimer:
    "Estimation indicative. Le rendement indiqué est une hypothèse : seuls certains placements, comme les livrets réglementés, garantissent le capital, et leur taux peut évoluer. Ce résultat ne constitue pas un conseil en investissement.",
  results: {
    heading: "Comprendre vos résultats",
    paragraphs: [
      "En mode « Combien épargner par mois », le simulateur calcule le versement mensuel constant qui permet d'atteindre exactement l'objectif à l'horizon choisi, en tenant compte de l'épargne déjà disponible et des intérêts.",
      "En mode « En combien de temps », il détermine le nombre de mois nécessaires avec le versement que vous pouvez consacrer chaque mois, et la date estimée d'atteinte de l'objectif.",
      "Les intérêts générés montrent la part de l'objectif financée par le rendement plutôt que par vos versements. Sur des horizons courts, elle reste généralement modeste.",
    ],
  },
  method: {
    heading: "Méthode de calcul",
    paragraphs: [
      "Les intérêts sont capitalisés chaque mois au taux mensuel équivalent au rendement annuel : (1 + i)^12 = 1 + r. Douze mois de capitalisation produisent donc exactement le rendement annuel indiqué. Les versements sont supposés effectués en fin de mois.",
    ],
    formulas: [
      "Taux mensuel : i = (1 + r)^(1/12) − 1",
      "Capital après n mois : C × (1 + i)^n + M × ((1 + i)^n − 1) ÷ i",
      "Versement nécessaire : M = (objectif − C × (1 + i)^n) × i ÷ ((1 + i)^n − 1)",
      "Sans rendement : M = (objectif − C) ÷ n",
      "Durée : plus petit nombre de mois n pour lequel le capital atteint l'objectif",
    ],
    list: [
      "C désigne l'épargne déjà disponible, M le versement mensuel et n le nombre de mois.",
      "Si l'objectif n'est pas atteignable en moins de 100 ans, ou si l'épargne ne peut pas augmenter, le simulateur l'indique explicitement.",
    ],
  },
  example: {
    heading: "Exemple concret",
    paragraphs: [
      "Vous souhaitez constituer un apport de 20 000 € dans 4 ans et disposez déjà de 2 000 €. Avec un rendement de 2 % par an, il faut épargner environ 357 € par mois. Vos versements totaliseront 17 152 €, et les intérêts apporteront environ 848 €.",
      "Si vous ne pouvez épargner que 300 € par mois, il vous faudra 57 mois, soit 4 ans et 9 mois, pour atteindre ces 20 000 €.",
    ],
  },
  limits: {
    heading: "Limites et hypothèses",
    list: [
      "Le rendement est supposé constant sur toute la durée, ce qui n'est jamais le cas pour les placements non garantis.",
      "La fiscalité des intérêts et les frais éventuels ne sont pas déduits : indiquez un rendement net.",
      "L'inflation n'est pas prise en compte : un objectif lointain devra peut-être être revu à la hausse pour conserver le même pouvoir d'achat.",
      "Les versements sont supposés réguliers, sans interruption.",
    ],
  },
  tips: {
    heading: "Conseils pratiques",
    list: [
      "Programmez un virement automatique le jour du versement de votre salaire : épargner devient alors un réflexe.",
      "Pour un objectif à moins de 3 ans, privilégiez des supports sans risque de perte en capital.",
      "Constituez d'abord une épargne de précaution avant d'investir sur des placements plus risqués.",
      "Si l'effort mensuel est trop élevé, allongez l'horizon plutôt que de compter sur un rendement plus élevé.",
    ],
  },
  faq: [
    {
      question: "Combien épargner par mois pour atteindre 10 000 € ?",
      answer:
        "Sans rendement, il faut 417 € par mois pendant 2 ans, 278 € par mois pendant 3 ans ou 167 € par mois pendant 5 ans. Un rendement positif réduit légèrement ces montants. Indiquez votre horizon et votre épargne actuelle dans le simulateur pour obtenir le montant exact.",
    },
    {
      question: "Quel rendement indiquer pour un livret d'épargne ?",
      answer:
        "Reprenez le taux en vigueur de votre livret, affiché par votre banque. Les taux des livrets réglementés sont fixés par les pouvoirs publics et révisés périodiquement : la projection est donc une estimation.",
    },
    {
      question: "Pourquoi les intérêts sont-ils si faibles sur quelques années ?",
      answer:
        "Parce que les intérêts composés produisent surtout leurs effets sur le long terme. Sur 2 à 4 ans, l'essentiel de l'objectif provient de vos versements. C'est sur 15, 20 ou 30 ans que les intérêts deviennent prépondérants.",
    },
    {
      question: "Que signifie « objectif impossible à atteindre » ?",
      answer:
        "Le simulateur l'indique lorsque, avec les paramètres saisis, l'épargne ne peut pas atteindre l'objectif : par exemple sans versement et sans rendement positif, avec un rendement négatif qui annule les versements, ou si plus de 100 ans seraient nécessaires.",
    },
  ],
};
