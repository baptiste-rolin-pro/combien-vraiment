import { finite, nonNegative } from "@/lib/utils/math";

/**
 * Coût réel des abonnements.
 *   équivalent mensuel = montant (mensuel) ou montant / 12 (annuel)
 *   total annuel = total mensuel × 12 ; projections à 5 et 10 ans sans revalorisation des prix.
 * Les abonnements désactivés sont exclus des totaux et comptés comme économies potentielles.
 */

export type Frequency = "monthly" | "annual";

export const SUBSCRIPTION_CATEGORIES = [
  { value: "video", label: "Streaming vidéo" },
  { value: "music", label: "Musique et audio" },
  { value: "software", label: "Logiciels et cloud" },
  { value: "news", label: "Presse et lecture" },
  { value: "sport", label: "Sport et bien-être" },
  { value: "telecom", label: "Téléphone et internet" },
  { value: "gaming", label: "Jeux vidéo" },
  { value: "shopping", label: "Livraison et shopping" },
  { value: "other", label: "Autre" },
] as const;

export type SubscriptionCategory = (typeof SUBSCRIPTION_CATEGORIES)[number]["value"];

export interface Subscription {
  id: string;
  name: string;
  category: SubscriptionCategory;
  amount: number;
  frequency: Frequency;
  active: boolean;
}

export interface SubscriptionsResult {
  monthlyTotal: number;
  annualTotal: number;
  fiveYearTotal: number;
  tenYearTotal: number;
  activeCount: number;
  inactiveCount: number;
  savingsMonthly: number;
  savingsAnnual: number;
  savingsFiveYears: number;
  savingsTenYears: number;
  byCategory: { category: SubscriptionCategory; label: string; monthly: number; sharePct: number }[];
  /** Abonnements actifs triés par coût mensuel décroissant. */
  ranking: { id: string; name: string; monthly: number; annual: number }[];
}

export function monthlyEquivalent(amount: number, frequency: Frequency): number {
  const a = nonNegative(finite(amount));
  return frequency === "annual" ? a / 12 : a;
}

export function costOverMonths(monthly: number, months: number): number {
  return nonNegative(finite(monthly)) * Math.max(0, months);
}

export function calculateSubscriptions(items: readonly Subscription[]): SubscriptionsResult {
  let monthlyTotal = 0;
  let savingsMonthly = 0;
  const categoryTotals = new Map<SubscriptionCategory, number>();
  const ranking: SubscriptionsResult["ranking"] = [];

  for (const item of items) {
    const monthly = monthlyEquivalent(item.amount, item.frequency);
    if (item.active) {
      monthlyTotal += monthly;
      categoryTotals.set(item.category, (categoryTotals.get(item.category) ?? 0) + monthly);
      ranking.push({ id: item.id, name: item.name || "Sans nom", monthly, annual: monthly * 12 });
    } else {
      savingsMonthly += monthly;
    }
  }

  const byCategory = SUBSCRIPTION_CATEGORIES.filter((c) => (categoryTotals.get(c.value) ?? 0) > 0)
    .map((c) => {
      const monthly = categoryTotals.get(c.value) ?? 0;
      return {
        category: c.value,
        label: c.label,
        monthly,
        sharePct: monthlyTotal > 0 ? (monthly / monthlyTotal) * 100 : 0,
      };
    })
    .sort((a, b) => b.monthly - a.monthly);

  return {
    monthlyTotal,
    annualTotal: monthlyTotal * 12,
    fiveYearTotal: costOverMonths(monthlyTotal, 60),
    tenYearTotal: costOverMonths(monthlyTotal, 120),
    activeCount: items.filter((i) => i.active).length,
    inactiveCount: items.filter((i) => !i.active).length,
    savingsMonthly,
    savingsAnnual: savingsMonthly * 12,
    savingsFiveYears: costOverMonths(savingsMonthly, 60),
    savingsTenYears: costOverMonths(savingsMonthly, 120),
    byCategory,
    ranking: ranking.sort((a, b) => b.monthly - a.monthly),
  };
}
