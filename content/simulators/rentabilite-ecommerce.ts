import type { SimulatorContent } from "@/types/simulator";

export const rentabiliteEcommerce: SimulatorContent = {
  intro:
    "Un produit qui se vend bien n'est pas forcément rentable. Frais de livraison, commissions, retours et publicité réduisent vite la marge. Ce simulateur calcule ce que rapporte vraiment chaque commande, votre seuil de rentabilité, le coût d'acquisition maximum et le ROAS minimum.",
  disclaimer:
    "Estimation indicative fondée sur des moyennes. Les hypothèses retenues pour les retours, les commissions et les remboursements sont détaillées ci-dessous et peuvent différer de vos conditions réelles. Ce résultat ne remplace pas un prévisionnel établi avec un professionnel.",
  results: {
    heading: "Comprendre vos résultats",
    paragraphs: [
      "La marge contributive par commande est ce qui reste d'une vente moyenne après le coût du produit, la logistique, la livraison, les frais de paiement, les commissions, les retours et le coût d'acquisition client. C'est elle qui finance vos charges fixes.",
      "Le seuil de rentabilité est le nombre de commandes mensuelles à partir duquel la somme des marges contributives couvre les charges fixes.",
      "Le CAC maximum à l'équilibre est le coût d'acquisition au-delà duquel chaque commande devient déficitaire. Le ROAS minimum est le chiffre d'affaires publicitaire à générer pour chaque euro dépensé afin de rester à l'équilibre.",
    ],
  },
  method: {
    heading: "Méthode de calcul",
    paragraphs: [
      "Tous les calculs sont faits hors taxes, en supposant que vous êtes assujetti à la TVA et que vous la récupérez sur vos achats. Les frais de paiement et la commission de la place de marché sont calculés sur le prix TTC payé par le client.",
    ],
    formulas: [
      "Prix HT = prix TTC ÷ (1 + TVA)",
      "Marge brute par commande = (prix HT − coût d'achat HT) × (1 − taux de retour)",
      "Coûts variables = logistique + livraison + frais de paiement + commission + taux de retour × coût d'un retour",
      "Marge contributive = marge brute − coûts variables − coût d'acquisition",
      "Résultat mensuel = commandes × marge contributive − charges fixes",
      "Seuil de rentabilité = charges fixes ÷ marge contributive (arrondi au supérieur)",
      "CAC maximum = marge brute − coûts variables",
      "ROAS minimum = prix TTC ÷ CAC maximum",
    ],
    list: [
      "Retours : la commande retournée est remboursée en totalité ; le produit est remis en stock et revendable, son coût d'achat n'est donc pas perdu.",
      "Les frais logistiques et de livraison aller, les frais de paiement, la commission et le coût d'acquisition d'une commande retournée sont considérés comme perdus (hypothèse prudente).",
      "Taux de marge = (prix HT − coût d'achat) ÷ coût d'achat ; taux de marque = (prix HT − coût d'achat) ÷ prix HT.",
    ],
  },
  example: {
    heading: "Exemple concret",
    paragraphs: [
      "Un produit est vendu 49,90 € TTC, soit 41,58 € HT avec une TVA à 20 %. Il coûte 14 € HT. Chaque commande engendre 2,50 € de logistique, 5,90 € de livraison et environ 1 € de frais de paiement. Le coût d'acquisition est de 9 € par commande, et 8 % des commandes sont retournées, avec un coût de 7 € par retour.",
      "La marge brute ressort à 25,38 € par commande, la marge contributive à 6,42 €. Avec 300 commandes par mois et 1 500 € de charges fixes, le résultat mensuel atteint environ 425 €. Le seuil de rentabilité est de 234 commandes par mois. Le coût d'acquisition ne doit pas dépasser 15,42 € par commande, ce qui correspond à un ROAS minimum de 3,24.",
    ],
  },
  limits: {
    heading: "Limites et hypothèses",
    list: [
      "Les valeurs sont des moyennes par commande : un panier contenant plusieurs produits doit être saisi comme une commande moyenne.",
      "Les politiques de remboursement des commissions en cas de retour varient selon les places de marché.",
      "Les produits retournés invendables, les pertes de stock et la casse ne sont pas modélisés : augmentez le coût d'un retour pour en tenir compte.",
      "L'impôt sur les bénéfices et la rémunération du dirigeant ne sont pas déduits, sauf si vous les incluez dans les charges fixes.",
      "En franchise en base de TVA, indiquez un taux de TVA de 0 % et un coût d'achat TTC.",
    ],
  },
  tips: {
    heading: "Conseils pratiques",
    list: [
      "Suivez votre marge contributive par produit, et pas seulement votre chiffre d'affaires.",
      "Augmenter le panier moyen (lots, ventes additionnelles, seuil de livraison gratuite) amortit les coûts fixes par commande.",
      "Réduisez les retours avec des fiches produits précises, des guides des tailles et des photos fidèles.",
      "Comparez le ROAS de vos campagnes au ROAS minimum calculé ici avant d'augmenter un budget publicitaire.",
    ],
  },
  faq: [
    {
      question: "Comment calculer la rentabilité d'une boutique en ligne ?",
      answer:
        "Calculez la marge contributive de chaque commande (prix HT moins coût du produit, logistique, livraison, frais de paiement, commissions, retours et coût d'acquisition), multipliez-la par le nombre de commandes, puis retranchez les charges fixes. Le simulateur fait ce calcul pour vous.",
    },
    {
      question: "Quelle différence entre taux de marge et taux de marque ?",
      answer:
        "Les deux mesurent la même marge commerciale, rapportée à une base différente. Le taux de marge la rapporte au coût d'achat HT ; le taux de marque, au prix de vente HT. Un produit acheté 14 € et vendu 41,58 € HT a un taux de marge de 197 % et un taux de marque de 66 %.",
    },
    {
      question: "Qu'est-ce que le ROAS minimum ?",
      answer:
        "Le ROAS (return on ad spend) est le chiffre d'affaires généré pour un euro de publicité. Le ROAS minimum est le niveau en dessous duquel la publicité coûte plus que la marge qu'elle rapporte. Il se calcule en divisant le prix de vente TTC par le coût d'acquisition maximum.",
    },
    {
      question: "Comment calculer le seuil de rentabilité ?",
      answer:
        "Divisez vos charges fixes mensuelles par la marge contributive par commande, puis arrondissez au nombre entier supérieur. Avec 1 500 € de charges fixes et 6,42 € de marge par commande, il faut 234 commandes par mois.",
    },
    {
      question: "Pourquoi les retours pèsent-ils autant sur la marge ?",
      answer:
        "Parce qu'une commande retournée ne rapporte rien, alors que la livraison aller, les frais de paiement, l'acquisition du client et le traitement du retour ont été payés. Dans la mode, où les taux de retour sont élevés, c'est souvent le premier levier de rentabilité.",
    },
  ],
};
