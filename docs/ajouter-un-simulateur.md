# Ajouter un nouveau simulateur

Comptez quatre fichiers à créer et deux lignes à ajouter. Tout le reste (route, sitemap, recherche, catalogue, catégories, menu, pied de page, image de partage, données structurées) est généré automatiquement.

Exemple : un simulateur « Coût d'un animal de compagnie », slug `cout-animal`.

## 1. La fonction de calcul — `lib/calculations/pet-cost.ts`

Une fonction pure, sans React, qui ne renvoie jamais `NaN` ni `Infinity` :

```ts
import { finite, nonNegative } from "@/lib/utils/math";

export interface PetCostInput {
  foodMonthly: number;
  vetAnnual: number;
  years: number;
}

export function calculatePetCost(raw: PetCostInput) {
  const years = Math.min(nonNegative(finite(raw.years)), 30);
  const annual = nonNegative(finite(raw.foodMonthly)) * 12 + nonNegative(finite(raw.vetAnnual));
  return { annual, monthly: annual / 12, total: annual * years };
}
```

Utilisez `finite`, `nonNegative`, `safeDiv`, `boundedRatePct` (`lib/utils/math.ts`) et documentez les formules en commentaire.

## 2. Les tests — `tests/calculations.test.ts` (ou un nouveau fichier `tests/pet-cost.test.ts`)

Couvrez un cas standard calculé à la main, les cas limites (zéro, valeurs extrêmes, `NaN`) et les erreurs de saisie. Le helper `expectAllFinite` du fichier existant vérifie l'absence de `NaN`/`Infinity`.

```bash
npm test
```

## 3. L'interface — `components/simulators/pet-cost-simulator.tsx`

Copiez un simulateur existant simple (par exemple `compound-interest-simulator.tsx`) et adaptez :

- `FIELDS` : définition des champs (`kind: "number" | "select" | "toggle"`, unité, bornes, pas, slider, aide, `advanced`) ;
- `DEFAULTS` et `PRESETS` : valeurs par défaut et exemples réalistes ;
- `CODEC = createFieldCodec(FIELDS, DEFAULTS)` : validation, partage par URL et sauvegarde locale fonctionnent sans code supplémentaire ;
- `useSimulatorState({ slug, category, defaults, codec })` : gère l'état, les exemples, la réinitialisation, l'URL, le localStorage et l'analytics ;
- les blocs de résultats : `ResultHero`, `ResultActions`, `StatGrid`, `ChartCard`, `Insight`, `LiveSummary`, et si besoin `LazyDonutChart` / `LazyTimeSeriesChart` (avec `DataTable`).

Puis déclarez-le dans `components/simulators/index.tsx` :

```ts
"cout-animal": dynamic(() => import("./pet-cost-simulator")),
```

## 4. Le contenu éditorial — `content/simulators/cout-animal.ts`

Un objet `SimulatorContent` : `intro`, `disclaimer`, `results`, `method` (avec `formulas`), `example`, `limits`, `tips`, `faq` (4 à 6 questions), `sources` facultatives. Vérifiez les chiffres de l'exemple avec la fonction de calcul. Toute règle présentée comme officielle doit être sourcée.

Puis déclarez-le dans `content/simulators/index.ts`.

## 5. L'entrée du registre — `data/simulators.ts`

```ts
{
  slug: "cout-animal",
  title: "Combien coûte vraiment un animal de compagnie ?",
  shortTitle: "Coût d'un animal",
  description: "Alimentation, vétérinaire, garde : le budget annuel de votre compagnon.",
  metaTitle: "Calcul du coût d'un chien ou d'un chat par an",   // 60 caractères max
  metaDescription: "…",                                        // 160 caractères max
  category: "vie-quotidienne",
  keywords: ["chien", "chat", "animal", "vétérinaire"],
  icon: "coffee",                     // ou ajoutez une icône dans components/ui/icon.tsx
  related: ["cout-abonnements", "objectif-epargne"],
  updatedAt: "2027-01-15",
},
```

`featured: true` l'ajoute à la sélection de l'accueil (gardez six simulateurs mis en avant, le test du registre le vérifie).

## 6. Vérifier

```bash
npm run check       # TypeScript, lint, tests unitaires
npm run build       # la nouvelle page apparaît dans la liste des routes
```

Ouvrez `/simulateurs/cout-animal`, testez sur mobile, en mode sombre et au clavier, puis vérifiez que la page figure dans `/sitemap.xml`.

## Ajouter une catégorie

Ajoutez son slug au type `CategorySlug` (`types/simulator.ts`) et une entrée dans `data/categories.ts`. La page `/categories/<slug>`, le menu et le sitemap suivent automatiquement.
