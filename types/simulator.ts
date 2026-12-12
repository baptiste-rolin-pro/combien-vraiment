/** Types partagés : catalogue, contenus éditoriaux et définitions des champs. */

export type CategorySlug =
  | "automobile"
  | "travail"
  | "finances"
  | "immobilier"
  | "entrepreneuriat"
  | "vie-quotidienne";

export type IconName =
  | "car"
  | "briefcase"
  | "clock"
  | "home"
  | "piggy-bank"
  | "repeat"
  | "trending-up"
  | "shopping-cart"
  | "wallet"
  | "building"
  | "rocket"
  | "coffee";

export interface Category {
  slug: CategorySlug;
  name: string;
  /** Phrase courte affichée sur les cartes. */
  description: string;
  metaTitle: string;
  metaDescription: string;
  /** Introduction éditoriale de la page catégorie. */
  intro: string[];
  icon: IconName;
}

export interface SimulatorMeta {
  slug: string;
  /** Titre H1 de la page. */
  title: string;
  /** Titre court pour les cartes, menus et la recherche. */
  shortTitle: string;
  /** Description courte (cartes, recherche). */
  description: string;
  metaTitle: string;
  metaDescription: string;
  category: CategorySlug;
  secondaryCategories?: CategorySlug[];
  /** Mots-clés et synonymes utilisés par la recherche interne (pas de meta keywords). */
  keywords: string[];
  icon: IconName;
  /** Slugs des simulateurs complémentaires. */
  related: string[];
  /** Sélection éditoriale de la page d'accueil. */
  featured?: boolean;
  /** Date de dernière mise à jour du contenu (ISO, AAAA-MM-JJ). */
  updatedAt: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface ContentSection {
  heading: string;
  paragraphs?: string[];
  list?: string[];
  /** Formules affichées dans un bloc dédié. */
  formulas?: string[];
}

export interface SourceLink {
  label: string;
  url: string;
}

export interface SimulatorContent {
  intro: string;
  /** Avertissement affiché sous le simulateur. */
  disclaimer: string;
  results: ContentSection;
  method: ContentSection;
  example: ContentSection;
  limits: ContentSection;
  tips: ContentSection;
  faq: FaqItem[];
  sources?: SourceLink[];
}

/* ------------------------------------------------------------------ */
/* Définitions des champs de saisie                                     */
/* ------------------------------------------------------------------ */

export type FieldUnit =
  | "eur"
  | "eurPerMonth"
  | "eurPerYear"
  | "percent"
  | "years"
  | "months"
  | "km"
  | "hours"
  | "days"
  | "l100"
  | "eurPerL"
  | "coef"
  | "count";

interface BaseField<K extends string> {
  key: K;
  label: string;
  help?: string;
  /** Affiché dans le bloc « Paramètres avancés ». */
  advanced?: boolean;
}

export interface NumberField<K extends string = string> extends BaseField<K> {
  kind: "number";
  unit: FieldUnit;
  min: number;
  max: number;
  step: number;
  /** Affiche un slider (bornes du slider facultatives, plus étroites que min/max). */
  slider?: { min?: number; max?: number; step?: number };
  decimals?: number;
}

export interface SelectField<K extends string = string> extends BaseField<K> {
  kind: "select";
  options: { value: string; label: string }[];
}

export interface ToggleField<K extends string = string> extends BaseField<K> {
  kind: "toggle";
}

export type FieldDef<K extends string = string> = NumberField<K> | SelectField<K> | ToggleField<K>;

export type ParamValue = number | string | boolean;
export type Params = Record<string, ParamValue>;

export interface Preset<T> {
  id: string;
  label: string;
  values: T;
}
