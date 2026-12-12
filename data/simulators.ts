import type { CategorySlug, SimulatorMeta } from "@/types/simulator";

/**
 * Registre central des simulateurs.
 * Pour ajouter un simulateur : ajoutez une entrée ici, puis son contenu (content/simulators),
 * son interface (components/simulators) et sa ligne dans components/simulators/index.tsx.
 * Les routes, le sitemap, la recherche, les catégories et le maillage sont générés automatiquement.
 */
export const simulators: SimulatorMeta[] = [
  {
    slug: "cout-voiture",
    title: "Combien coûte vraiment votre voiture ?",
    shortTitle: "Coût réel d'une voiture",
    description: "Décote, carburant, assurance, entretien : le coût mensuel et au kilomètre de votre véhicule.",
    metaTitle: "Calcul du coût d'une voiture par mois et par an",
    metaDescription:
      "Calculez le coût réel de votre voiture par mois, par an et au kilomètre : décote, carburant, assurance, entretien, crédit. Simulateur gratuit.",
    category: "automobile",
    secondaryCategories: ["vie-quotidienne"],
    keywords: [
      "voiture",
      "automobile",
      "auto",
      "véhicule",
      "coût au kilomètre",
      "budget voiture",
      "décote",
      "carburant",
      "essence",
      "électrique",
      "assurance auto",
      "entretien",
    ],
    icon: "car",
    related: ["cout-abonnements", "objectif-epargne", "achat-ou-location"],
    featured: true,
    updatedAt: "2026-12-12",
  },
  {
    slug: "salaire-freelance",
    title: "Quel chiffre d'affaires pour quitter son CDI ?",
    shortTitle: "CA nécessaire en freelance",
    description: "Le chiffre d'affaires et le taux journalier à viser pour vous verser le revenu net souhaité.",
    metaTitle: "Simulateur salaire freelance : CA et TJM nécessaires",
    metaDescription:
      "Quel chiffre d'affaires et quel TJM pour gagner le revenu net visé en freelance ? Cotisations, impôt, charges et marge de sécurité modifiables.",
    category: "entrepreneuriat",
    secondaryCategories: ["travail"],
    keywords: [
      "freelance",
      "indépendant",
      "micro-entreprise",
      "auto-entrepreneur",
      "TJM",
      "taux journalier",
      "chiffre d'affaires",
      "quitter son CDI",
      "salaire",
      "portage",
      "consultant",
    ],
    icon: "briefcase",
    related: ["rentabilite-ecommerce", "heures-supplementaires", "objectif-epargne"],
    featured: true,
    updatedAt: "2026-12-12",
  },
  {
    slug: "heures-supplementaires",
    title: "Combien vous rapportent vos heures supplémentaires ?",
    shortTitle: "Heures supplémentaires",
    description: "Le montant brut et net de vos heures sup, majorations à 25 % et 50 % comprises.",
    metaTitle: "Calcul des heures supplémentaires : brut, net, majorations",
    metaDescription:
      "Calculez le montant brut et net de vos heures supplémentaires avec les majorations de 25 % et 50 %, et leur gain sur un an. Simulateur gratuit.",
    category: "travail",
    keywords: [
      "heures sup",
      "heures supplémentaires",
      "majoration",
      "25 %",
      "50 %",
      "salaire",
      "brut",
      "net",
      "taux horaire",
      "39 heures",
      "défiscalisation",
    ],
    icon: "clock",
    related: ["salaire-freelance", "objectif-epargne", "interets-composes"],
    featured: true,
    updatedAt: "2026-12-12",
  },
  {
    slug: "achat-ou-location",
    title: "Faut-il acheter ou louer son logement ?",
    shortTitle: "Acheter ou louer",
    description: "Comparez le patrimoine constitué en achetant ou en louant, à budget mensuel égal.",
    metaTitle: "Simulateur achat ou location immobilier",
    metaDescription:
      "Acheter ou louer ? Comparez mensualités, frais de notaire, patrimoine net et point d'équilibre selon vos hypothèses. Simulateur immobilier gratuit.",
    category: "immobilier",
    secondaryCategories: ["finances"],
    keywords: [
      "immobilier",
      "acheter",
      "louer",
      "location",
      "loyer",
      "crédit immobilier",
      "prêt",
      "mensualité",
      "frais de notaire",
      "résidence principale",
      "appartement",
      "maison",
    ],
    icon: "home",
    related: ["interets-composes", "objectif-epargne", "cout-voiture"],
    featured: true,
    updatedAt: "2026-12-12",
  },
  {
    slug: "objectif-epargne",
    title: "Combien épargner pour atteindre votre objectif ?",
    shortTitle: "Objectif d'épargne",
    description: "Le versement mensuel nécessaire, ou le temps qu'il vous faudra, pour atteindre une somme.",
    metaTitle: "Calcul objectif d'épargne : combien épargner par mois",
    metaDescription:
      "Calculez combien épargner chaque mois pour atteindre votre objectif, ou en combien de temps vous l'atteindrez. Simulateur d'épargne gratuit.",
    category: "finances",
    keywords: [
      "épargne",
      "épargner",
      "économiser",
      "objectif",
      "projet",
      "apport",
      "livret",
      "versement mensuel",
      "mettre de côté",
    ],
    icon: "piggy-bank",
    related: ["interets-composes", "cout-abonnements", "achat-ou-location"],
    featured: true,
    updatedAt: "2026-12-12",
  },
  {
    slug: "cout-abonnements",
    title: "Combien vous coûtent vraiment vos abonnements ?",
    shortTitle: "Coût des abonnements",
    description: "Additionnez vos abonnements et voyez leur coût réel sur 1, 5 et 10 ans.",
    metaTitle: "Calcul du coût de vos abonnements sur 1, 5 et 10 ans",
    metaDescription:
      "Listez vos abonnements, voyez leur coût mensuel, annuel et sur 10 ans, et simulez les économies en en supprimant certains. Gratuit et anonyme.",
    category: "vie-quotidienne",
    secondaryCategories: ["finances"],
    keywords: [
      "abonnements",
      "abonnement",
      "streaming",
      "musique",
      "salle de sport",
      "forfait",
      "dépenses récurrentes",
      "économies",
      "budget",
    ],
    icon: "repeat",
    related: ["objectif-epargne", "interets-composes", "cout-voiture"],
    featured: true,
    updatedAt: "2026-12-12",
  },
  {
    slug: "interets-composes",
    title: "Simulateur d'intérêts composés",
    shortTitle: "Intérêts composés",
    description: "L'évolution de votre capital avec des versements réguliers, avant et après inflation.",
    metaTitle: "Simulateur d'intérêts composés avec versements mensuels",
    metaDescription:
      "Simulez la croissance de votre capital avec intérêts composés et versements mensuels, et mesurez l'effet de l'inflation. Gratuit et sans inscription.",
    category: "finances",
    keywords: [
      "intérêts composés",
      "capitalisation",
      "placement",
      "investissement",
      "rendement",
      "épargne",
      "inflation",
      "capital",
      "assurance vie",
      "bourse",
    ],
    icon: "trending-up",
    related: ["objectif-epargne", "achat-ou-location", "cout-abonnements"],
    updatedAt: "2026-12-12",
  },
  {
    slug: "rentabilite-ecommerce",
    title: "Votre boutique en ligne est-elle rentable ?",
    shortTitle: "Rentabilité e-commerce",
    description: "Marge par commande, seuil de rentabilité, CAC maximum et ROAS minimum.",
    metaTitle: "Calcul rentabilité e-commerce : marge et seuil",
    metaDescription:
      "Calculez la marge contributive par commande, le seuil de rentabilité, le CAC maximum et le ROAS minimum de votre boutique en ligne. Gratuit.",
    category: "entrepreneuriat",
    keywords: [
      "e-commerce",
      "ecommerce",
      "boutique en ligne",
      "marge",
      "seuil de rentabilité",
      "ROAS",
      "CAC",
      "coût d'acquisition",
      "marketplace",
      "dropshipping",
      "taux de marge",
      "taux de marque",
    ],
    icon: "shopping-cart",
    related: ["salaire-freelance", "objectif-epargne", "interets-composes"],
    updatedAt: "2026-12-12",
  },
];

export function getSimulator(slug: string): SimulatorMeta | undefined {
  return simulators.find((s) => s.slug === slug);
}

export function getSimulatorsByCategory(category: CategorySlug): SimulatorMeta[] {
  return simulators.filter((s) => s.category === category || s.secondaryCategories?.includes(category));
}

export function getRelatedSimulators(slug: string): SimulatorMeta[] {
  const sim = getSimulator(slug);
  if (!sim) return [];
  return sim.related.map(getSimulator).filter((s): s is SimulatorMeta => Boolean(s));
}

export const featuredSimulators = simulators.filter((s) => s.featured);
