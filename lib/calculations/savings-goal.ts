import { boundedRatePct, finite, monthlyRateFromAnnualPct, nonNegative } from "@/lib/utils/math";
import { futureValue } from "./compound";

/**
 * Objectif d'épargne. Même convention que les intérêts composés : capitalisation mensuelle au taux
 * actuariel équivalent, versements en fin de mois.
 *
 * Mode « monthly » (versement nécessaire pour atteindre l'objectif en n mois) :
 *   M = (G − C × (1 + i)^n) × i / ((1 + i)^n − 1)      (M = (G − C) / n si i = 0)
 *
 * Mode « duration » (temps nécessaire avec un versement donné) : plus petit nombre entier de mois n
 *   tel que V(n) ≥ G, recherché mois par mois jusqu'à 100 ans.
 */

export const MAX_MONTHS = 1200;

export type SavingsMode = "monthly" | "duration";

export interface SavingsGoalInput {
  mode: SavingsMode;
  goal: number;
  currentSavings: number;
  monthlyContribution: number;
  annualReturnPct: number;
  horizonYears: number;
}

export type SavingsStatus = "ok" | "already-reached" | "impossible";

export interface SavingsGoalResult {
  status: SavingsStatus;
  message?: string;
  /** Versement mensuel retenu (calculé en mode monthly, saisi en mode duration). */
  monthlyContribution: number;
  months: number | null;
  finalBalance: number;
  totalContributions: number;
  initialSavings: number;
  interest: number;
  progress: { month: number; balance: number; contributions: number }[];
}

function buildProgress(initial: number, monthly: number, ratePct: number, months: number) {
  const i = monthlyRateFromAnnualPct(ratePct);
  const points: SavingsGoalResult["progress"] = [{ month: 0, balance: initial, contributions: initial }];
  const step = months > 120 ? 12 : months > 36 ? 3 : 1;
  let balance = initial;
  for (let m = 1; m <= months; m++) {
    balance = balance * (1 + i) + monthly;
    if (m % step === 0 || m === months) {
      points.push({ month: m, balance, contributions: initial + monthly * m });
    }
  }
  return points;
}

export function calculateSavingsGoal(raw: SavingsGoalInput): SavingsGoalResult {
  const goal = nonNegative(finite(raw.goal));
  const current = nonNegative(finite(raw.currentSavings));
  const ratePct = boundedRatePct(raw.annualReturnPct);
  const i = monthlyRateFromAnnualPct(ratePct);

  const result = (
    status: SavingsStatus,
    monthly: number,
    months: number | null,
    message?: string,
  ): SavingsGoalResult => {
    const n = months ?? 0;
    const finalBalance = futureValue(current, monthly, ratePct, n);
    const totalContributions = monthly * n;
    return {
      status,
      message,
      monthlyContribution: monthly,
      months,
      finalBalance,
      totalContributions,
      initialSavings: current,
      interest: finalBalance - current - totalContributions,
      progress: months !== null ? buildProgress(current, monthly, ratePct, n) : [],
    };
  };

  if (current >= goal) {
    return result("already-reached", 0, 0, "Votre épargne actuelle atteint déjà cet objectif.");
  }

  if (raw.mode === "monthly") {
    const n = Math.round(Math.min(nonNegative(finite(raw.horizonYears)), 100) * 12);
    if (n <= 0) {
      return result("impossible", 0, null, "Indiquez un horizon d'au moins un mois pour calculer l'effort d'épargne.");
    }
    const growth = Math.pow(1 + i, n);
    const remaining = goal - current * growth;
    if (remaining <= 0) {
      return result(
        "already-reached",
        0,
        n,
        "Avec le rendement indiqué, votre épargne actuelle suffit à atteindre l'objectif sans nouveau versement.",
      );
    }
    const monthly = Math.abs(i) < 1e-12 ? remaining / n : (remaining * i) / (growth - 1);
    if (!Number.isFinite(monthly) || monthly <= 0) {
      return result("impossible", 0, null, "Les paramètres saisis ne permettent pas de calculer un versement.");
    }
    return result("ok", monthly, n);
  }

  const monthly = nonNegative(finite(raw.monthlyContribution));
  let balance = current;
  for (let m = 1; m <= MAX_MONTHS; m++) {
    balance = balance * (1 + i) + monthly;
    if (balance >= goal - 1e-9) return result("ok", monthly, m);
  }
  const reason =
    monthly <= 0 && ratePct <= 0
      ? "Sans versement et sans rendement positif, votre épargne n'augmente pas."
      : "Avec ces paramètres, l'objectif n'est pas atteint en moins de 100 ans. Augmentez le versement mensuel ou revoyez l'objectif.";
  return result("impossible", monthly, null, reason);
}
