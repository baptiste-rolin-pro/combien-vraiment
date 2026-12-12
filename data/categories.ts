import type { Category, CategorySlug } from "@/types/simulator";

export const categories: Category[] = [
  {
    slug: "automobile",
    name: "Automobile",
    description: "Le vrai prix d'une voiture, au-delà du prix d'achat.",
    metaTitle: "Simulateurs automobile : coût réel d'une voiture",
    metaDescription:
      "Calculez le coût réel de votre voiture par mois, par an et au kilomètre : décote, carburant, assurance, entretien. Gratuit et sans inscription.",
    intro: [
      "Le prix affiché chez le concessionnaire ne dit presque rien de ce qu'une voiture coûte vraiment. La décote, le carburant, l'assurance, l'entretien et le stationnement pèsent souvent plus lourd que l'achat lui-même.",
      "Ces simulateurs additionnent toutes ces dépenses pour obtenir un coût mensuel et un coût au kilomètre comparables d'un véhicule à l'autre.",
    ],
    icon: "car",
  },
  {
    slug: "travail",
    name: "Travail et revenus",
    description: "Salaire, heures supplémentaires, revenus d'indépendant.",
    metaTitle: "Simulateurs travail et revenus : salaire, heures sup",
    metaDescription:
      "Estimez vos heures supplémentaires, votre salaire net ou le chiffre d'affaires nécessaire pour vivre de votre activité en freelance.",
    intro: [
      "Combien rapportent vraiment vos heures supplémentaires ? Quel chiffre d'affaires viser pour gagner autant qu'en CDI ? Les réponses dépendent de règles de calcul souvent mal connues.",
      "Ces simulateurs détaillent chaque étape, du brut au net, avec des taux modifiables pour coller à votre situation.",
    ],
    icon: "briefcase",
  },
  {
    slug: "finances",
    name: "Finances personnelles",
    description: "Épargne, placements et intérêts composés.",
    metaTitle: "Simulateurs finances personnelles : épargne, intérêts",
    metaDescription:
      "Calculez l'effort d'épargne nécessaire pour un projet, simulez des intérêts composés et mesurez l'effet de l'inflation. Gratuit et sans inscription.",
    intro: [
      "Épargner régulièrement, même de petites sommes, produit des effets considérables sur le long terme. Encore faut-il savoir combien mettre de côté et pendant combien de temps.",
      "Ces outils vous aident à fixer un objectif réaliste et à distinguer ce que vous versez de ce que vos placements génèrent.",
    ],
    icon: "wallet",
  },
  {
    slug: "immobilier",
    name: "Immobilier",
    description: "Acheter ou louer, et ce que chaque choix coûte vraiment.",
    metaTitle: "Simulateurs immobilier : acheter ou louer",
    metaDescription:
      "Comparez l'achat et la location de votre logement : mensualités, frais de notaire, patrimoine net et point d'équilibre. Gratuit et sans inscription.",
    intro: [
      "Acheter n'est pas toujours plus avantageux que louer, et l'inverse non plus. Tout dépend du prix, des taux, de la durée pendant laquelle vous resterez dans le logement et de ce que vous feriez de votre épargne.",
      "Ces simulateurs comparent les deux scénarios à budget égal pour vous aider à décider en connaissance de cause.",
    ],
    icon: "building",
  },
  {
    slug: "entrepreneuriat",
    name: "Entrepreneuriat",
    description: "Chiffre d'affaires, marges et seuil de rentabilité.",
    metaTitle: "Simulateurs entrepreneuriat : CA, marge, rentabilité",
    metaDescription:
      "Calculez votre taux journalier en freelance, la marge et le seuil de rentabilité de votre boutique en ligne. Gratuit et sans inscription.",
    intro: [
      "Lancer une activité, c'est d'abord vérifier qu'elle peut faire vivre son fondateur. Chiffre d'affaires minimal, marge réelle après frais, coût d'acquisition supportable : quelques calculs suffisent à éviter de mauvaises surprises.",
      "Ces simulateurs posent les bonnes questions et rendent les hypothèses visibles.",
    ],
    icon: "rocket",
  },
  {
    slug: "vie-quotidienne",
    name: "Vie quotidienne",
    description: "Les petites dépenses récurrentes qui finissent par compter.",
    metaTitle: "Simulateurs vie quotidienne : abonnements, dépenses",
    metaDescription:
      "Additionnez vos abonnements et dépenses récurrentes pour voir ce qu'ils coûtent sur 1, 5 et 10 ans, et combien vous pourriez économiser.",
    intro: [
      "Un abonnement à 9,99 € par mois paraît anodin. Une dizaine d'abonnements de ce type représentent pourtant plusieurs milliers d'euros en quelques années.",
      "Ces simulateurs rendent visibles les dépenses récurrentes pour vous aider à faire le tri.",
    ],
    icon: "coffee",
  },
];

export const categoryMap: Record<CategorySlug, Category> = Object.fromEntries(
  categories.map((c) => [c.slug, c]),
) as Record<CategorySlug, Category>;

export function getCategory(slug: string): Category | undefined {
  return categories.find((c) => c.slug === slug);
}
