import { finite, nonNegative, safeDiv } from "@/lib/utils/math";

/**
 * Chiffre d'affaires nécessaire pour atteindre un revenu net cible en indépendant.
 *
 * Deux bases de calcul, au choix de l'utilisateur :
 *
 * 1. « revenue » (micro-entreprise, versement libératoire) — cotisations et impôt sont des
 *    pourcentages du chiffre d'affaires :
 *      net = CA × (1 − tc − ti) − charges
 *      CA  = (net + charges) / (1 − tc − ti)
 *
 * 2. « profit » (régime réel, société) — cotisations sur le bénéfice, impôt sur le revenu après cotisations :
 *      bénéfice = CA − charges
 *      net      = bénéfice × (1 − tc) × (1 − ti)
 *      CA       = net / ((1 − tc)(1 − ti)) + charges
 *
 * Le revenu cible est perçu 12 mois par an ; les charges courent 12 mois par an ; le chiffre
 * d'affaires n'est facturé que pendant les mois travaillés.
 *   TJM = CA annuel / (jours facturables par mois × mois travaillés)
 *
 * Modèle simplifié : il ne reproduit pas l'intégralité de la fiscalité française (barème progressif,
 * abattements, plafonds, CFE, TVA…).
 */

export type FreelanceBase = "revenue" | "profit";

export interface FreelanceInput {
  netMonthlyTarget: number;
  socialRatePct: number;
  taxRatePct: number;
  monthlyExpenses: number;
  billableDaysPerMonth: number;
  monthsWorked: number;
  safetyMarginPct: number;
  base: FreelanceBase;
}

export interface FreelanceResult {
  valid: boolean;
  error?: string;
  annualRevenue: number;
  /** CA moyen lissé sur 12 mois. */
  monthlyRevenueAverage: number;
  /** CA à facturer par mois travaillé. */
  monthlyRevenuePerWorkedMonth: number;
  dailyRate: number | null;
  annualRevenueWithMargin: number;
  monthlyRevenueWithMargin: number;
  dailyRateWithMargin: number | null;
  billableDaysPerYear: number;
  /** Répartition annuelle (sans marge de sécurité). */
  split: { expenses: number; social: number; tax: number; net: number };
}

const EMPTY: Omit<FreelanceResult, "valid" | "error"> = {
  annualRevenue: 0,
  monthlyRevenueAverage: 0,
  monthlyRevenuePerWorkedMonth: 0,
  dailyRate: null,
  annualRevenueWithMargin: 0,
  monthlyRevenueWithMargin: 0,
  dailyRateWithMargin: null,
  billableDaysPerYear: 0,
  split: { expenses: 0, social: 0, tax: 0, net: 0 },
};

export function calculateFreelance(raw: FreelanceInput): FreelanceResult {
  const net = nonNegative(finite(raw.netMonthlyTarget)) * 12;
  const tc = Math.min(Math.max(finite(raw.socialRatePct), 0), 100) / 100;
  const ti = Math.min(Math.max(finite(raw.taxRatePct), 0), 100) / 100;
  const expenses = nonNegative(finite(raw.monthlyExpenses)) * 12;
  const days = nonNegative(finite(raw.billableDaysPerMonth));
  const months = Math.min(nonNegative(finite(raw.monthsWorked)), 12);
  const margin = nonNegative(finite(raw.safetyMarginPct)) / 100;

  let annualRevenue: number;
  let social: number;
  let tax: number;

  if (raw.base === "revenue") {
    const keep = 1 - tc - ti;
    if (keep <= 0) {
      return {
        ...EMPTY,
        valid: false,
        error:
          "La somme des taux de cotisations et d'imposition atteint ou dépasse 100 % du chiffre d'affaires : l'objectif est impossible à atteindre.",
      };
    }
    annualRevenue = (net + expenses) / keep;
    social = annualRevenue * tc;
    tax = annualRevenue * ti;
  } else {
    const keep = (1 - tc) * (1 - ti);
    if (keep <= 0) {
      return {
        ...EMPTY,
        valid: false,
        error: "Un taux de 100 % ne laisse aucun revenu disponible : l'objectif est impossible à atteindre.",
      };
    }
    const profit = net / keep;
    social = profit * tc;
    tax = (profit - social) * ti;
    annualRevenue = profit + expenses;
  }

  const billableDaysPerYear = days * months;
  const annualRevenueWithMargin = annualRevenue * (1 + margin);

  return {
    valid: true,
    annualRevenue,
    monthlyRevenueAverage: annualRevenue / 12,
    monthlyRevenuePerWorkedMonth: safeDiv(annualRevenue, months) ?? 0,
    dailyRate: safeDiv(annualRevenue, billableDaysPerYear),
    annualRevenueWithMargin,
    monthlyRevenueWithMargin: annualRevenueWithMargin / 12,
    dailyRateWithMargin: safeDiv(annualRevenueWithMargin, billableDaysPerYear),
    billableDaysPerYear,
    split: { expenses, social, tax, net },
  };
}
