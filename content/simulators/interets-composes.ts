import type { SimulatorContent } from "@/types/simulator";

export const interetsComposes: SimulatorContent = {
  intro:
    "Les intérêts composés produisent eux-mêmes des intérêts, et cet effet s'accélère avec le temps. Simulez l'évolution de votre capital avec un versement initial et des versements mensuels, et mesurez ce qu'il vaudra réellement une fois l'inflation déduite.",
  disclaimer:
    "Simulation indicative : les rendements ne sont jamais garantis, à l'exception de certains supports réglementés, et les marchés financiers peuvent baisser. Les performances passées ne préjugent pas des performances futures. Ce résultat ne constitue pas un conseil en investissement.",
  results: {
    heading: "Comprendre vos résultats",
    paragraphs: [
      "Le capital final est la valeur estimée de votre placement à la fin de la durée choisie. Il se décompose en deux parts : la somme de vos versements, qui vous appartient quoi qu'il arrive en l'absence de perte, et les intérêts cumulés, générés par le rendement.",
      "Le capital en euros d'aujourd'hui corrige ce montant de l'inflation : il indique le pouvoir d'achat que représentera ce capital, exprimé en euros actuels.",
      "Le graphique montre comment la part des intérêts grandit avec le temps : c'est l'effet boule de neige des intérêts composés.",
    ],
  },
  method: {
    heading: "Méthode de calcul",
    paragraphs: [
      "Convention de capitalisation : les intérêts sont capitalisés chaque mois au taux mensuel équivalent au rendement annuel (taux actuariel). Un capital placé 12 mois progresse donc exactement du rendement annuel indiqué. Les versements mensuels sont effectués en fin de mois. Aucun frais ni impôt n'est déduit.",
    ],
    formulas: [
      "Taux mensuel : i = (1 + r)^(1/12) − 1",
      "Capital après n mois : C × (1 + i)^n + M × ((1 + i)^n − 1) ÷ i",
      "Total des versements = C + M × n",
      "Intérêts cumulés = capital final − total des versements",
      "Capital en euros d'aujourd'hui = capital final ÷ (1 + inflation)^années",
    ],
    list: [
      "C est le capital initial, M le versement mensuel, r le rendement annuel et n le nombre de mois.",
      "Certains simulateurs divisent simplement le taux annuel par 12 (taux proportionnel), ce qui donne un rendement effectif légèrement supérieur au taux affiché.",
    ],
  },
  example: {
    heading: "Exemple concret",
    paragraphs: [
      "Vous placez 5 000 € puis versez 200 € par mois pendant 20 ans, avec un rendement estimé de 4 % par an. Vos versements totalisent 53 000 €. Le capital final atteint environ 83 724 €, dont 30 724 € d'intérêts.",
      "Avec 2 % d'inflation par an, ces 83 724 € représenteront un pouvoir d'achat d'environ 56 344 € d'aujourd'hui. Et en versant seulement 200 € par mois, sans capital de départ, on obtient environ 72 768 € après 20 ans, mais 137 054 € après 30 ans : 10 années de plus font presque doubler le capital.",
    ],
  },
  limits: {
    heading: "Limites et hypothèses",
    list: [
      "Le rendement est supposé constant chaque année ; en réalité, il varie et peut être négatif certaines années.",
      "Les frais de gestion, les frais d'entrée et la fiscalité réduisent le rendement réel : indiquez un rendement net.",
      "L'inflation est supposée constante.",
      "Les versements sont supposés réguliers et ne sont pas revalorisés dans le temps.",
    ],
  },
  tips: {
    heading: "Conseils pratiques",
    list: [
      "Commencer tôt compte davantage que verser beaucoup : le temps est le premier moteur des intérêts composés.",
      "Comparez les frais des supports : un point de frais annuels en moins pèse lourd sur 20 ou 30 ans.",
      "Choisissez un rendement prudent pour vos projections, et testez aussi un scénario défavorable.",
      "Diversifiez vos placements et adaptez le niveau de risque à votre horizon.",
    ],
  },
  faq: [
    {
      question: "Qu'est-ce que les intérêts composés ?",
      answer:
        "Ce sont des intérêts calculés non seulement sur le capital de départ, mais aussi sur les intérêts déjà accumulés. Les gains produisent à leur tour des gains, ce qui accélère la croissance du capital au fil du temps.",
    },
    {
      question: "Combien rapporte un placement de 200 € par mois ?",
      answer:
        "Avec un rendement de 4 % par an et sans capital de départ, 200 € par mois donnent environ 72 768 € après 20 ans (pour 48 000 € versés) et 137 054 € après 30 ans (pour 72 000 € versés). Ces montants ne sont pas garantis et dépendent du rendement réel.",
    },
    {
      question: "En combien de temps un capital double-t-il ?",
      answer:
        "On peut l'estimer en divisant 72 par le rendement annuel en pourcent : environ 18 ans à 4 %, 12 ans à 6 %. Le simulateur affiche la durée exacte, calculée par la formule ln(2) ÷ ln(1 + r).",
    },
    {
      question: "Pourquoi tenir compte de l'inflation ?",
      answer:
        "Parce qu'un euro dans 20 ans permettra d'acheter moins de choses qu'aujourd'hui. Le capital en euros d'aujourd'hui donne une idée plus juste de ce que représentera réellement votre épargne.",
    },
    {
      question: "Quelle convention de capitalisation utilise ce simulateur ?",
      answer:
        "Une capitalisation mensuelle au taux actuariel équivalent : (1 + taux mensuel)^12 = 1 + taux annuel. Les versements sont faits en fin de mois. Cette convention garantit qu'un rendement de 4 % par an produit exactement 4 % sur un an.",
    },
  ],
};
