import { boundedRatePct, finite, monthlyRateFromAnnualPct, nonNegative } from "@/lib/utils/math";

/**
 * Acheter ou louer sa résidence : comparaison du patrimoine net à horizon donné.
 *
 * Simulation mois par mois. Les deux ménages disposent au départ de la même somme (l'apport) et
 * dépensent chaque mois le même budget : le plus élevé des deux coûts mensuels.
 *
 * Propriétaire
 *  - Coût d'acquisition = prix + frais de notaire. L'apport finance d'abord ces frais ; le reste est emprunté.
 *  - Mensualité constante (prêt amortissable) : M = L × r / (1 − (1 + r)^−n), r = taux annuel / 12.
 *  - Assurance emprunteur : pourcentage annuel du capital initial, réparti sur 12 mois, pendant le prêt.
 *  - Taxe foncière et charges/entretien, indexées chaque année.
 *  - Patrimoine = valeur du bien × (1 − frais de revente) − capital restant dû + épargne placée.
 *
 * Locataire
 *  - Loyer indexé chaque année.
 *  - L'apport est placé dès le départ au rendement alternatif.
 *  - Patrimoine = épargne placée.
 *
 * Placement des écarts de trésorerie : chaque mois, celui des deux qui dépense le moins place la
 * différence au rendement alternatif (taux mensuel actuariel équivalent).
 *
 * Non pris en compte : fiscalité de l'épargne, aides (PTZ), évolution de taux variables,
 * travaux exceptionnels, frais de déménagement, plus-values imposables (hors résidence principale).
 */

export interface RentVsBuyInput {
  propertyPrice: number;
  downPayment: number;
  loanRatePct: number;
  loanYears: number;
  insuranceRatePct: number;
  notaryFeesPct: number;
  propertyTaxAnnual: number;
  maintenanceAnnual: number;
  monthlyRent: number;
  rentGrowthPct: number;
  priceGrowthPct: number;
  savingsReturnPct: number;
  horizonYears: number;
  costsGrowthPct: number;
  saleCostsPct: number;
}

export interface RentVsBuyYear {
  year: number;
  ownerNetWorth: number;
  renterNetWorth: number;
  ownerCumulativeCost: number;
  renterCumulativeCost: number;
  propertyValue: number;
  remainingPrincipal: number;
  equity: number;
}

export interface RentVsBuyResult {
  valid: boolean;
  error?: string;
  loanAmount: number;
  notaryFees: number;
  monthlyPayment: number;
  monthlyInsurance: number;
  ownerFirstMonthCost: number;
  renterFirstMonthCost: number;
  ownerCumulativeCost: number;
  renterCumulativeCost: number;
  /** Coûts non récupérables (intérêts, assurance, notaire, taxe, charges, frais de revente). */
  ownerSunkCost: number;
  renterSunkCost: number;
  totalInterest: number;
  propertyValueEnd: number;
  remainingPrincipalEnd: number;
  equityEnd: number;
  ownerNetWorth: number;
  renterNetWorth: number;
  ownerPortfolioEnd: number;
  /** Écart de patrimoine (propriétaire − locataire) à l'horizon. */
  difference: number;
  /** Premier mois à partir duquel l'achat reste devant jusqu'à l'horizon (null si jamais). */
  breakEvenMonth: number | null;
  loanEndsWithinHorizon: boolean;
  years: RentVsBuyYear[];
}

export function annuityPayment(principal: number, annualRatePct: number, months: number): number {
  if (principal <= 0 || months <= 0) return 0;
  const r = boundedRatePct(annualRatePct) / 100 / 12;
  if (Math.abs(r) < 1e-12) return principal / months;
  const payment = (principal * r) / (1 - Math.pow(1 + r, -months));
  return Number.isFinite(payment) ? payment : principal / months;
}

export function calculateRentVsBuy(raw: RentVsBuyInput): RentVsBuyResult {
  const price = nonNegative(finite(raw.propertyPrice));
  const apport = nonNegative(finite(raw.downPayment));
  const loanYears = nonNegative(finite(raw.loanYears));
  const horizonYears = Math.min(nonNegative(finite(raw.horizonYears)), 50);
  const notaryFees = (price * nonNegative(finite(raw.notaryFeesPct))) / 100;
  const acquisition = price + notaryFees;
  const apportUsed = Math.min(apport, acquisition);
  const loanAmount = acquisition - apportUsed;
  const n = Math.round(loanYears * 12);
  const horizonMonths = Math.round(horizonYears * 12);

  const empty: RentVsBuyResult = {
    valid: false,
    loanAmount,
    notaryFees,
    monthlyPayment: 0,
    monthlyInsurance: 0,
    ownerFirstMonthCost: 0,
    renterFirstMonthCost: 0,
    ownerCumulativeCost: 0,
    renterCumulativeCost: 0,
    ownerSunkCost: 0,
    renterSunkCost: 0,
    totalInterest: 0,
    propertyValueEnd: 0,
    remainingPrincipalEnd: 0,
    equityEnd: 0,
    ownerNetWorth: 0,
    renterNetWorth: 0,
    ownerPortfolioEnd: 0,
    difference: 0,
    breakEvenMonth: null,
    loanEndsWithinHorizon: false,
    years: [],
  };

  if (price <= 0) return { ...empty, error: "Indiquez le prix du bien." };
  if (horizonMonths <= 0) return { ...empty, error: "Indiquez une durée de comparaison d'au moins un an." };
  if (loanAmount > 0 && n <= 0) {
    return { ...empty, error: "Un emprunt est nécessaire : indiquez une durée de crédit d'au moins un an." };
  }

  const monthlyRate = boundedRatePct(raw.loanRatePct) / 100 / 12;
  const monthlyPayment = annuityPayment(loanAmount, raw.loanRatePct, n);
  const monthlyInsurance = (loanAmount * nonNegative(finite(raw.insuranceRatePct))) / 100 / 12;
  const rho = monthlyRateFromAnnualPct(raw.savingsReturnPct);
  const priceGrowth = boundedRatePct(raw.priceGrowthPct) / 100;
  const rentGrowth = boundedRatePct(raw.rentGrowthPct) / 100;
  const costsGrowth = boundedRatePct(raw.costsGrowthPct) / 100;
  const saleCosts = Math.min(nonNegative(finite(raw.saleCostsPct)), 100) / 100;
  const rent0 = nonNegative(finite(raw.monthlyRent));
  const tax0 = nonNegative(finite(raw.propertyTaxAnnual)) / 12;
  const maintenance0 = nonNegative(finite(raw.maintenanceAnnual)) / 12;

  let balance = loanAmount;
  let ownerPortfolio = apport - apportUsed;
  let renterPortfolio = apport;
  let ownerCum = apportUsed;
  let renterCum = 0;
  let ownerSunk = notaryFees;
  let totalInterest = 0;
  let ownerFirst = 0;
  let renterFirst = 0;
  let breakEvenMonth: number | null = null;
  const years: RentVsBuyYear[] = [];

  let propertyValue = price;
  let ownerNW = 0;
  let renterNW = 0;

  for (let m = 1; m <= horizonMonths; m++) {
    const yearIdx = Math.floor((m - 1) / 12);
    const rent = rent0 * Math.pow(1 + rentGrowth, yearIdx);
    const costFactor = Math.pow(1 + costsGrowth, yearIdx);
    const tax = tax0 * costFactor;
    const maintenance = maintenance0 * costFactor;

    let payment = 0;
    let insurance = 0;
    if (m <= n && balance > 0) {
      const interest = balance * monthlyRate;
      payment = Math.min(monthlyPayment, balance + interest);
      balance = Math.max(0, balance - (payment - interest));
      insurance = monthlyInsurance;
      totalInterest += interest;
      ownerSunk += interest;
    }

    const ownerCost = payment + insurance + tax + maintenance;
    ownerSunk += insurance + tax + maintenance;
    if (m === 1) {
      ownerFirst = ownerCost;
      renterFirst = rent;
    }

    ownerPortfolio *= 1 + rho;
    renterPortfolio *= 1 + rho;
    const diff = ownerCost - rent;
    if (diff > 0) renterPortfolio += diff;
    else ownerPortfolio += -diff;

    ownerCum += ownerCost;
    renterCum += rent;

    propertyValue = price * Math.pow(1 + priceGrowth, m / 12);
    ownerNW = propertyValue * (1 - saleCosts) - balance + ownerPortfolio;
    renterNW = renterPortfolio;

    if (ownerNW >= renterNW) {
      if (breakEvenMonth === null) breakEvenMonth = m;
    } else {
      breakEvenMonth = null;
    }

    if (m % 12 === 0 || m === horizonMonths) {
      years.push({
        year: m / 12,
        ownerNetWorth: ownerNW,
        renterNetWorth: renterNW,
        ownerCumulativeCost: ownerCum,
        renterCumulativeCost: renterCum,
        propertyValue,
        remainingPrincipal: balance,
        equity: propertyValue - balance,
      });
    }
  }

  const saleCostEnd = propertyValue * saleCosts;

  return {
    valid: true,
    loanAmount,
    notaryFees,
    monthlyPayment,
    monthlyInsurance,
    ownerFirstMonthCost: ownerFirst,
    renterFirstMonthCost: renterFirst,
    ownerCumulativeCost: ownerCum,
    renterCumulativeCost: renterCum,
    ownerSunkCost: ownerSunk + saleCostEnd,
    renterSunkCost: renterCum,
    totalInterest,
    propertyValueEnd: propertyValue,
    remainingPrincipalEnd: balance,
    equityEnd: propertyValue - balance,
    ownerNetWorth: ownerNW,
    renterNetWorth: renterNW,
    ownerPortfolioEnd: ownerPortfolio,
    difference: ownerNW - renterNW,
    breakEvenMonth,
    loanEndsWithinHorizon: n > 0 && n <= horizonMonths,
    years,
  };
}
