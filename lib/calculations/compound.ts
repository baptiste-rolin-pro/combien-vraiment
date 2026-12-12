import { boundedRatePct, finite, monthlyRateFromAnnualPct, nonNegative } from "@/lib/utils/math";

/**
 * Moteur commun d'épargne à intérêts composés.
 *
 * Convention de capitalisation (documentée et identique dans tous les simulateurs) :
 *  - capitalisation mensuelle au taux mensuel équivalent (actuariel) : i = (1 + r)^(1/12) − 1,
 *    de sorte que 12 mois de capitalisation produisent exactement le rendement annuel r ;
 *  - versements effectués en fin de mois ;
 *  - aucun frais ni fiscalité.
 *
 *  Valeur après n mois : V(n) = C × (1 + i)^n + M × ((1 + i)^n − 1) / i   (V(n) = C + M × n si i = 0)
 */

export function futureValue(initial: number, monthly: number, annualRatePct: number, months: number): number {
  const i = monthlyRateFromAnnualPct(annualRatePct);
  const n = Math.max(0, months);
  const growth = Math.pow(1 + i, n);
  if (Math.abs(i) < 1e-12) return initial + monthly * n;
  return initial * growth + (monthly * (growth - 1)) / i;
}

export interface CompoundInput {
  initialCapital: number;
  monthlyContribution: number;
  annualReturnPct: number;
  years: number;
  inflationPct: number;
}

export interface CompoundYear {
  year: number;
  balance: number;
  contributions: number;
  interest: number;
  realBalance: number;
}

export interface CompoundResult {
  finalCapital: number;
  totalContributions: number;
  totalInterest: number;
  realFinalCapital: number;
  /** Part des intérêts dans le capital final, en pourcent. */
  interestSharePct: number;
  years: CompoundYear[];
}

export function calculateCompound(raw: CompoundInput): CompoundResult {
  const initial = nonNegative(finite(raw.initialCapital));
  const monthly = nonNegative(finite(raw.monthlyContribution));
  const years = Math.min(nonNegative(finite(raw.years)), 80);
  const months = Math.round(years * 12);
  const ratePct = boundedRatePct(raw.annualReturnPct);
  const inflation = boundedRatePct(raw.inflationPct) / 100;
  const i = monthlyRateFromAnnualPct(ratePct);

  const series: CompoundYear[] = [
    { year: 0, balance: initial, contributions: initial, interest: 0, realBalance: initial },
  ];
  let balance = initial;
  let contributions = initial;
  for (let m = 1; m <= months; m++) {
    balance = balance * (1 + i) + monthly;
    contributions += monthly;
    if (m % 12 === 0 || m === months) {
      const y = m / 12;
      series.push({
        year: y,
        balance,
        contributions,
        interest: balance - contributions,
        realBalance: balance / Math.pow(1 + inflation, y),
      });
    }
  }

  const realFinal = balance / Math.pow(1 + inflation, months / 12);
  const totalInterest = balance - contributions;
  return {
    finalCapital: balance,
    totalContributions: contributions,
    totalInterest,
    realFinalCapital: Number.isFinite(realFinal) ? realFinal : 0,
    interestSharePct: balance > 0 ? (totalInterest / balance) * 100 : 0,
    years: series,
  };
}
