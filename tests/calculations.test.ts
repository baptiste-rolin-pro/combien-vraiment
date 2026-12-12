import { describe, expect, it } from "vitest";
import { calculateCarCost, type CarCostInput } from "@/lib/calculations/car-cost";
import { calculateFreelance, type FreelanceInput } from "@/lib/calculations/freelance";
import { calculateOvertime, equivalentWeeklyHours, type OvertimeInput } from "@/lib/calculations/overtime";
import { annuityPayment, calculateRentVsBuy, type RentVsBuyInput } from "@/lib/calculations/rent-vs-buy";
import { calculateCompound, futureValue } from "@/lib/calculations/compound";
import { calculateSavingsGoal } from "@/lib/calculations/savings-goal";
import { calculateSubscriptions, monthlyEquivalent, type Subscription } from "@/lib/calculations/subscriptions";
import { calculateEcommerce, type EcommerceInput } from "@/lib/calculations/ecommerce";

/** Vérifie récursivement qu'aucune valeur numérique n'est NaN ou Infinity. */
function expectAllFinite(value: unknown, path = "result"): void {
  if (typeof value === "number") {
    expect(Number.isFinite(value), `${path} = ${value}`).toBe(true);
  } else if (Array.isArray(value)) {
    value.forEach((v, i) => expectAllFinite(v, `${path}[${i}]`));
  } else if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) expectAllFinite(v, `${path}.${k}`);
  }
}

const EXTREMES = [0, -1, -1e9, 1e12, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY];

/* ------------------------------------------------------------------ */
describe("Coût réel d'une voiture", () => {
  const base: CarCostInput = {
    purchasePrice: 20000,
    years: 5,
    resaleValue: 8000,
    annualKm: 12000,
    consumption: 6,
    fuelPrice: 1.8,
    insuranceMonthly: 50,
    maintenanceAnnual: 600,
    parkingMonthly: 0,
    tollsAnnual: 100,
    otherAnnual: 200,
    financingInterest: 1500,
  };

  it("calcule le coût total, mensuel, annuel et au kilomètre", () => {
    const r = calculateCarCost(base);
    expect(r.valid).toBe(true);
    expect(r.depreciation).toBe(12000);
    expect(r.annualFuel).toBeCloseTo(1296, 6);
    expect(r.annualRecurring).toBeCloseTo(2796, 6);
    expect(r.totalCost).toBeCloseTo(27480, 6);
    expect(r.monthlyCost).toBeCloseTo(458, 6);
    expect(r.annualCost).toBeCloseTo(5496, 6);
    expect(r.costPerKm).toBeCloseTo(0.458, 6);
  });

  it("ne compte pas deux fois le prix d'achat : seul le coût des intérêts s'ajoute à la décote", () => {
    const cash = calculateCarCost({ ...base, financingInterest: 0 });
    const credit = calculateCarCost(base);
    expect(credit.totalCost - cash.totalCost).toBeCloseTo(1500, 6);
    expect(cash.totalCost).toBeLessThan(base.purchasePrice + 5 * 2796);
  });

  it("la répartition totalise le coût total et les parts font 100 %", () => {
    const r = calculateCarCost(base);
    const total = r.breakdown.reduce((a, b) => a + b.total, 0);
    expect(total).toBeCloseTo(r.totalCost, 6);
    expect(r.breakdown.reduce((a, b) => a + b.sharePct, 0)).toBeCloseTo(100, 6);
  });

  it("la projection se termine sur le coût total et gère une durée non entière", () => {
    const r = calculateCarCost({ ...base, years: 2.5 });
    expect(r.projection).toHaveLength(3);
    expect(r.projection.at(-1)?.year).toBe(2.5);
    expect(r.projection.at(-1)?.cumulative).toBeCloseTo(r.totalCost, 6);
  });

  it("gère une durée nulle et des kilomètres nuls sans NaN", () => {
    expect(calculateCarCost({ ...base, years: 0 }).valid).toBe(false);
    const r = calculateCarCost({ ...base, annualKm: 0 });
    expect(r.costPerKm).toBeNull();
    expectAllFinite(r);
  });

  it("signale une valeur de revente supérieure au prix d'achat", () => {
    const r = calculateCarCost({ ...base, resaleValue: 25000 });
    expect(r.depreciation).toBe(-5000);
    expect(r.warnings.length).toBe(1);
  });

  it("résiste aux valeurs extrêmes", () => {
    for (const v of EXTREMES) {
      const input = Object.fromEntries(Object.keys(base).map((k) => [k, v])) as unknown as CarCostInput;
      expectAllFinite(calculateCarCost(input));
      expectAllFinite(calculateCarCost({ ...base, purchasePrice: v, annualKm: v }));
    }
  });
});

/* ------------------------------------------------------------------ */
describe("Chiffre d'affaires freelance", () => {
  const micro: FreelanceInput = {
    netMonthlyTarget: 3000,
    socialRatePct: 25.6,
    taxRatePct: 2.2,
    monthlyExpenses: 200,
    billableDaysPerMonth: 18,
    monthsWorked: 11,
    safetyMarginPct: 10,
    base: "revenue",
  };

  it("base chiffre d'affaires (micro-entreprise)", () => {
    const r = calculateFreelance(micro);
    const expected = (36000 + 2400) / (1 - 0.256 - 0.022);
    expect(r.valid).toBe(true);
    expect(r.annualRevenue).toBeCloseTo(expected, 6);
    expect(r.monthlyRevenueAverage).toBeCloseTo(expected / 12, 6);
    expect(r.monthlyRevenuePerWorkedMonth).toBeCloseTo(expected / 11, 6);
    expect(r.billableDaysPerYear).toBe(198);
    expect(r.dailyRate).toBeCloseTo(expected / 198, 6);
    expect(r.annualRevenueWithMargin).toBeCloseTo(expected * 1.1, 6);
  });

  it("la répartition reconstitue exactement le chiffre d'affaires et le revenu net", () => {
    for (const base of ["revenue", "profit"] as const) {
      const r = calculateFreelance({ ...micro, base, socialRatePct: 45, taxRatePct: 10 });
      const { expenses, social, tax, net } = r.split;
      expect(expenses + social + tax + net).toBeCloseTo(r.annualRevenue, 6);
      expect(net).toBeCloseTo(36000, 6);
    }
  });

  it("base bénéfice (régime réel)", () => {
    const r = calculateFreelance({ ...micro, base: "profit", socialRatePct: 45, taxRatePct: 10 });
    expect(r.annualRevenue).toBeCloseTo(36000 / (0.55 * 0.9) + 2400, 6);
    expect(r.split.tax).toBeCloseTo(4000, 6);
  });

  it("rejette des taux cumulés de 100 % ou plus", () => {
    const r = calculateFreelance({ ...micro, socialRatePct: 60, taxRatePct: 40 });
    expect(r.valid).toBe(false);
    expect(r.error).toBeTruthy();
    expect(calculateFreelance({ ...micro, base: "profit", socialRatePct: 100 }).valid).toBe(false);
  });

  it("aucun jour facturable : TJM indisponible sans division par zéro", () => {
    const r = calculateFreelance({ ...micro, billableDaysPerMonth: 0 });
    expect(r.dailyRate).toBeNull();
    expectAllFinite(r);
    expect(calculateFreelance({ ...micro, monthsWorked: 0 }).dailyRate).toBeNull();
  });

  it("résiste aux valeurs extrêmes", () => {
    for (const v of EXTREMES) {
      expectAllFinite(calculateFreelance({ ...micro, netMonthlyTarget: v, monthlyExpenses: v, safetyMarginPct: v }));
      expectAllFinite(calculateFreelance({ ...micro, socialRatePct: v, taxRatePct: v }));
    }
  });
});

/* ------------------------------------------------------------------ */
describe("Heures supplémentaires", () => {
  const base: OvertimeInput = {
    grossMonthly: 2000,
    weeklyHours: 35,
    splitMode: "manual",
    extraHours: 0,
    hoursTier1: 8,
    hoursTier2: 2,
    tier1RatePct: 25,
    tier2RatePct: 50,
    netCoefficient: 0.78,
    employeeReductionPct: 11.31,
    monthsPerYear: 12,
  };

  it("contrat de 35 h : taux horaire et heures majorées", () => {
    const r = calculateOvertime(base);
    const hourly = 2000 / ((35 * 52) / 12);
    expect(r.hourlyRate).toBeCloseTo(hourly, 6);
    expect(r.overtimeGross).toBeCloseTo(hourly * (8 * 1.25 + 2 * 1.5), 6);
    expect(r.overtimeNetCoefficient).toBeCloseTo(0.8931, 6);
    expect(r.overtimeNet).toBeCloseTo(r.overtimeGross * 0.8931, 6);
    expect(r.totalGross).toBeCloseTo(2000 + r.overtimeGross, 6);
    expect(r.totalNet).toBeCloseTo(1560 + r.overtimeNet, 6);
    expect(r.annualGainNet).toBeCloseTo(r.overtimeNet * 12, 6);
  });

  it("contrat de 39 h : les 4 heures structurelles sont déjà rémunérées dans le salaire", () => {
    expect(equivalentWeeklyHours(39, 0.25, 0.5)).toBeCloseTo(40, 9);
    expect(equivalentWeeklyHours(45, 0.25, 0.5)).toBeCloseTo(35 + 8 * 1.25 + 2 * 1.5, 9);
    const r = calculateOvertime({ ...base, weeklyHours: 39 });
    expect(r.hourlyRate).toBeCloseTo(2000 / ((40 * 52) / 12), 6);
    expect(r.structuralHoursMonthly).toBeCloseTo((4 * 52) / 12, 6);
  });

  it("répartition automatique : les 8 premières heures hebdomadaires au-delà de 35 h sont à 25 %", () => {
    const r = calculateOvertime({ ...base, weeklyHours: 39, splitMode: "auto", extraHours: 30 });
    const weeks = 52 / 12;
    expect(r.hoursTier1).toBeCloseTo(4 * weeks, 6);
    expect(r.hoursTier2).toBeCloseTo(30 - 4 * weeks, 6);
    expect(r.totalExtraHours).toBeCloseTo(30, 6);
    const small = calculateOvertime({ ...base, splitMode: "auto", extraHours: 10 });
    expect(small.hoursTier1).toBeCloseTo(10, 6);
    expect(small.hoursTier2).toBeCloseTo(0, 6);
  });

  it("taux de majoration personnalisés", () => {
    const r = calculateOvertime({ ...base, tier1RatePct: 10, tier2RatePct: 10 });
    expect(r.overtimeGross).toBeCloseTo(r.hourlyRate * 10 * 1.1, 6);
  });

  it("le coefficient net des HS ne dépasse jamais 1", () => {
    const r = calculateOvertime({ ...base, netCoefficient: 0.95, employeeReductionPct: 11.31 });
    expect(r.overtimeNetCoefficient).toBe(1);
  });

  it("avertit au-delà du contingent annuel et du plafond d'exonération", () => {
    const r = calculateOvertime({ ...base, grossMonthly: 6000, hoursTier1: 20, hoursTier2: 10 });
    expect(r.warnings.some((w) => w.includes("contingent"))).toBe(true);
    expect(r.warnings.some((w) => w.includes("plafond"))).toBe(true);
  });

  it("durée hebdomadaire nulle : erreur explicite, sans NaN", () => {
    const r = calculateOvertime({ ...base, weeklyHours: 0 });
    expect(r.valid).toBe(false);
    expectAllFinite(r);
  });

  it("résiste aux valeurs extrêmes", () => {
    for (const v of EXTREMES) {
      expectAllFinite(calculateOvertime({ ...base, grossMonthly: v, hoursTier1: v, hoursTier2: v }));
      expectAllFinite(calculateOvertime({ ...base, splitMode: "auto", extraHours: v, weeklyHours: v }));
    }
  });
});

/* ------------------------------------------------------------------ */
describe("Acheter ou louer", () => {
  const base: RentVsBuyInput = {
    propertyPrice: 250000,
    downPayment: 40000,
    loanRatePct: 3.5,
    loanYears: 20,
    insuranceRatePct: 0.3,
    notaryFeesPct: 7.5,
    propertyTaxAnnual: 1200,
    maintenanceAnnual: 1500,
    monthlyRent: 950,
    rentGrowthPct: 1.5,
    priceGrowthPct: 1,
    savingsReturnPct: 3,
    horizonYears: 25,
    costsGrowthPct: 2,
    saleCostsPct: 0,
  };

  it("mensualité d'un prêt amortissable (formule standard)", () => {
    expect(annuityPayment(200000, 3.5, 240)).toBeCloseTo(1159.92, 2);
    expect(annuityPayment(120000, 0, 240)).toBeCloseTo(500, 9);
    expect(annuityPayment(0, 3, 240)).toBe(0);
  });

  it("finance les frais de notaire par l'apport et emprunte le reste", () => {
    const r = calculateRentVsBuy(base);
    expect(r.notaryFees).toBeCloseTo(18750, 6);
    expect(r.loanAmount).toBeCloseTo(250000 + 18750 - 40000, 6);
    expect(r.monthlyInsurance).toBeCloseTo((228750 * 0.003) / 12, 6);
  });

  it("le prêt est intégralement remboursé à son terme et les intérêts sont cohérents", () => {
    const r = calculateRentVsBuy(base);
    expect(r.loanEndsWithinHorizon).toBe(true);
    expect(r.remainingPrincipalEnd).toBeCloseTo(0, 4);
    expect(r.totalInterest).toBeCloseTo(r.monthlyPayment * 240 - r.loanAmount, 2);
  });

  it("cas sans crédit ni rendement : le patrimoine s'explique simplement", () => {
    const r = calculateRentVsBuy({
      ...base,
      propertyPrice: 200000,
      downPayment: 200000,
      notaryFeesPct: 0,
      loanRatePct: 0,
      insuranceRatePct: 0,
      propertyTaxAnnual: 0,
      maintenanceAnnual: 0,
      monthlyRent: 1000,
      rentGrowthPct: 0,
      priceGrowthPct: 0,
      savingsReturnPct: 0,
      costsGrowthPct: 0,
      horizonYears: 10,
    });
    expect(r.loanAmount).toBe(0);
    expect(r.ownerNetWorth).toBeCloseTo(200000 + 120000, 6);
    expect(r.renterNetWorth).toBeCloseTo(200000, 6);
    expect(r.difference).toBeCloseTo(120000, 6);
    expect(r.breakEvenMonth).toBe(1);
    expect(r.renterCumulativeCost).toBeCloseTo(120000, 6);
  });

  it("frais de notaire et de revente : l'acheteur démarre en retard, l'équilibre peut ne jamais être atteint", () => {
    const r = calculateRentVsBuy({ ...base, monthlyRent: 300, horizonYears: 3, saleCostsPct: 5 });
    expect(r.difference).toBeLessThan(0);
    expect(r.breakEvenMonth).toBeNull();
  });

  it("à budget égal, la différence de trésorerie est placée par celui qui dépense le moins", () => {
    const r = calculateRentVsBuy({ ...base, savingsReturnPct: 0, horizonYears: 1 });
    // Le locataire place la différence entre le coût propriétaire et son loyer.
    const expectedRenter = 40000 + (r.ownerCumulativeCost - 40000 - r.renterCumulativeCost);
    expect(r.renterNetWorth).toBeCloseTo(expectedRenter, 4);
  });

  it("produit une ligne par année de comparaison", () => {
    const r = calculateRentVsBuy(base);
    expect(r.years).toHaveLength(25);
    expect(r.years.at(-1)?.ownerNetWorth).toBeCloseTo(r.ownerNetWorth, 6);
  });

  it("erreurs de saisie explicites", () => {
    expect(calculateRentVsBuy({ ...base, propertyPrice: 0 }).valid).toBe(false);
    expect(calculateRentVsBuy({ ...base, horizonYears: 0 }).valid).toBe(false);
    expect(calculateRentVsBuy({ ...base, loanYears: 0 }).valid).toBe(false);
    expect(calculateRentVsBuy({ ...base, loanYears: 0, downPayment: 300000 }).valid).toBe(true);
  });

  it("gère des taux négatifs et des valeurs extrêmes", () => {
    expectAllFinite(calculateRentVsBuy({ ...base, priceGrowthPct: -5, savingsReturnPct: -2, loanRatePct: 0 }));
    for (const v of EXTREMES) {
      expectAllFinite(calculateRentVsBuy({ ...base, monthlyRent: v, downPayment: v, loanRatePct: v }));
      expectAllFinite(calculateRentVsBuy({ ...base, priceGrowthPct: v, rentGrowthPct: v, horizonYears: v }));
    }
  });
});

/* ------------------------------------------------------------------ */
describe("Intérêts composés", () => {
  it("la capitalisation mensuelle actuarielle reproduit exactement le rendement annuel", () => {
    expect(futureValue(10000, 0, 5, 120)).toBeCloseTo(10000 * 1.05 ** 10, 6);
    const r = calculateCompound({ initialCapital: 10000, monthlyContribution: 0, annualReturnPct: 5, years: 10, inflationPct: 0 });
    expect(r.finalCapital).toBeCloseTo(16288.946, 2);
    expect(r.years).toHaveLength(11);
  });

  it("rendement nul : capital = versements", () => {
    const r = calculateCompound({ initialCapital: 10000, monthlyContribution: 100, annualReturnPct: 0, years: 10, inflationPct: 0 });
    expect(r.finalCapital).toBeCloseTo(22000, 6);
    expect(r.totalContributions).toBeCloseTo(22000, 6);
    expect(r.totalInterest).toBeCloseTo(0, 6);
  });

  it("versements mensuels en fin de mois : formule fermée = simulation", () => {
    const r = calculateCompound({ initialCapital: 5000, monthlyContribution: 200, annualReturnPct: 4, years: 15, inflationPct: 0 });
    expect(r.finalCapital).toBeCloseTo(futureValue(5000, 200, 4, 180), 4);
    expect(r.totalContributions).toBeCloseTo(5000 + 200 * 180, 6);
    expect(r.totalInterest).toBeCloseTo(r.finalCapital - r.totalContributions, 6);
  });

  it("ajuste le capital de l'inflation", () => {
    const r = calculateCompound({ initialCapital: 10000, monthlyContribution: 0, annualReturnPct: 5, years: 10, inflationPct: 2 });
    expect(r.realFinalCapital).toBeCloseTo(r.finalCapital / 1.02 ** 10, 6);
  });

  it("rendement négatif et valeurs extrêmes", () => {
    const r = calculateCompound({ initialCapital: 10000, monthlyContribution: 0, annualReturnPct: -10, years: 2, inflationPct: 0 });
    expect(r.finalCapital).toBeCloseTo(8100, 4);
    expect(r.totalInterest).toBeLessThan(0);
    for (const v of EXTREMES) {
      expectAllFinite(calculateCompound({ initialCapital: v, monthlyContribution: v, annualReturnPct: v, years: 30, inflationPct: v }));
      expectAllFinite(calculateCompound({ initialCapital: 1000, monthlyContribution: 10, annualReturnPct: 5, years: v, inflationPct: 2 }));
    }
  });
});

/* ------------------------------------------------------------------ */
describe("Objectif d'épargne", () => {
  it("mode versement : rendement nul", () => {
    const r = calculateSavingsGoal({ mode: "monthly", goal: 10000, currentSavings: 0, monthlyContribution: 0, annualReturnPct: 0, horizonYears: 2 });
    expect(r.status).toBe("ok");
    expect(r.monthlyContribution).toBeCloseTo(10000 / 24, 6);
    expect(r.finalBalance).toBeCloseTo(10000, 6);
  });

  it("mode versement : avec rendement, le versement calculé atteint exactement l'objectif", () => {
    const r = calculateSavingsGoal({ mode: "monthly", goal: 50000, currentSavings: 5000, monthlyContribution: 0, annualReturnPct: 3, horizonYears: 8 });
    expect(futureValue(5000, r.monthlyContribution, 3, 96)).toBeCloseTo(50000, 4);
    expect(r.interest).toBeCloseTo(r.finalBalance - 5000 - r.totalContributions, 6);
  });

  it("mode durée : nombre de mois entier minimal", () => {
    const r = calculateSavingsGoal({ mode: "duration", goal: 10000, currentSavings: 0, monthlyContribution: 500, annualReturnPct: 0, horizonYears: 0 });
    expect(r.months).toBe(20);
    const r2 = calculateSavingsGoal({ mode: "duration", goal: 10001, currentSavings: 0, monthlyContribution: 500, annualReturnPct: 0, horizonYears: 0 });
    expect(r2.months).toBe(21);
  });

  it("objectif déjà atteint", () => {
    expect(calculateSavingsGoal({ mode: "duration", goal: 1000, currentSavings: 2000, monthlyContribution: 0, annualReturnPct: 0, horizonYears: 1 }).status).toBe("already-reached");
    const r = calculateSavingsGoal({ mode: "monthly", goal: 11000, currentSavings: 10000, monthlyContribution: 0, annualReturnPct: 5, horizonYears: 5 });
    expect(r.status).toBe("already-reached");
    expect(r.monthlyContribution).toBe(0);
  });

  it("objectif impossible : message explicite", () => {
    const a = calculateSavingsGoal({ mode: "duration", goal: 10000, currentSavings: 100, monthlyContribution: 0, annualReturnPct: 0, horizonYears: 0 });
    expect(a.status).toBe("impossible");
    expect(a.message).toBeTruthy();
    const b = calculateSavingsGoal({ mode: "duration", goal: 1e9, currentSavings: 0, monthlyContribution: 1, annualReturnPct: -5, horizonYears: 0 });
    expect(b.status).toBe("impossible");
    const c = calculateSavingsGoal({ mode: "monthly", goal: 10000, currentSavings: 0, monthlyContribution: 0, annualReturnPct: 3, horizonYears: 0 });
    expect(c.status).toBe("impossible");
  });

  it("résiste aux valeurs extrêmes", () => {
    for (const v of EXTREMES) {
      for (const mode of ["monthly", "duration"] as const) {
        expectAllFinite(calculateSavingsGoal({ mode, goal: v, currentSavings: v, monthlyContribution: v, annualReturnPct: v, horizonYears: v }));
        expectAllFinite(calculateSavingsGoal({ mode, goal: 20000, currentSavings: 0, monthlyContribution: 300, annualReturnPct: v, horizonYears: 5 }));
      }
    }
  });
});

/* ------------------------------------------------------------------ */
describe("Coût des abonnements", () => {
  const items: Subscription[] = [
    { id: "a", name: "Vidéo", category: "video", amount: 10, frequency: "monthly", active: true },
    { id: "b", name: "Cloud", category: "software", amount: 120, frequency: "annual", active: true },
    { id: "c", name: "Sport", category: "sport", amount: 15, frequency: "monthly", active: false },
  ];

  it("convertit les paiements annuels en équivalent mensuel", () => {
    expect(monthlyEquivalent(120, "annual")).toBe(10);
    expect(monthlyEquivalent(-5, "monthly")).toBe(0);
  });

  it("totaux, projections et économies potentielles", () => {
    const r = calculateSubscriptions(items);
    expect(r.monthlyTotal).toBe(20);
    expect(r.annualTotal).toBe(240);
    expect(r.fiveYearTotal).toBe(1200);
    expect(r.tenYearTotal).toBe(2400);
    expect(r.savingsMonthly).toBe(15);
    expect(r.savingsAnnual).toBe(180);
    expect(r.savingsTenYears).toBe(1800);
    expect(r.activeCount).toBe(2);
    expect(r.inactiveCount).toBe(1);
  });

  it("répartition par catégorie", () => {
    const r = calculateSubscriptions(items);
    expect(r.byCategory).toHaveLength(2);
    expect(r.byCategory.reduce((a, c) => a + c.sharePct, 0)).toBeCloseTo(100, 9);
  });

  it("liste vide et montants invalides", () => {
    const empty = calculateSubscriptions([]);
    expect(empty.monthlyTotal).toBe(0);
    expect(empty.byCategory).toHaveLength(0);
    expectAllFinite(calculateSubscriptions([{ ...items[0], amount: Number.NaN }, { ...items[1], amount: Number.POSITIVE_INFINITY }]));
  });
});

/* ------------------------------------------------------------------ */
describe("Rentabilité e-commerce", () => {
  const base: EcommerceInput = {
    priceTTC: 60,
    vatRatePct: 20,
    purchaseCostHT: 20,
    logisticsCost: 3,
    shippingCost: 5,
    paymentFeePct: 1.5,
    paymentFeeFixed: 0.25,
    marketplaceFeePct: 0,
    cac: 10,
    returnRatePct: 0,
    returnCost: 6,
    ordersPerMonth: 100,
    fixedCostsMonthly: 500,
  };

  it("harmonise HT/TTC et calcule les marges", () => {
    const r = calculateEcommerce(base);
    expect(r.priceHT).toBeCloseTo(50, 9);
    expect(r.vatPerOrder).toBeCloseTo(10, 9);
    expect(r.grossMarginPerOrder).toBeCloseTo(30, 9);
    expect(r.paymentFees).toBeCloseTo(1.15, 9);
    expect(r.contributionBeforeCac).toBeCloseTo(20.85, 9);
    expect(r.contributionPerOrder).toBeCloseTo(10.85, 9);
    expect(r.markupRatePct).toBeCloseTo(150, 9);
    expect(r.marginRatePct).toBeCloseTo(60, 9);
  });

  it("résultat mensuel, seuil de rentabilité, CAC max et ROAS minimum", () => {
    const r = calculateEcommerce(base);
    expect(r.monthlyRevenueHT).toBeCloseTo(5000, 9);
    expect(r.monthlyRevenueTTC).toBeCloseTo(6000, 9);
    expect(r.monthlyResult).toBeCloseTo(585, 9);
    expect(r.breakEvenOrders).toBe(47);
    expect(r.maxCac).toBeCloseTo(20.85, 9);
    expect(r.maxCacWithFixed).toBeCloseTo(15.85, 9);
    expect(r.minRoas).toBeCloseTo(60 / 20.85, 9);
  });

  it("au seuil de rentabilité, le résultat mensuel devient positif ou nul", () => {
    const r = calculateEcommerce(base);
    const atBreakEven = calculateEcommerce({ ...base, ordersPerMonth: r.breakEvenOrders ?? 0 });
    const justBelow = calculateEcommerce({ ...base, ordersPerMonth: (r.breakEvenOrders ?? 0) - 1 });
    expect(atBreakEven.monthlyResult).toBeGreaterThanOrEqual(0);
    expect(justBelow.monthlyResult).toBeLessThan(0);
  });

  it("intègre les retours : CA et marge réduits, coût du retour ajouté, produit remis en stock", () => {
    const r = calculateEcommerce({ ...base, returnRatePct: 10 });
    expect(r.netRevenueHTPerOrder).toBeCloseTo(45, 9);
    expect(r.grossMarginPerOrder).toBeCloseTo(27, 9);
    expect(r.returnCostPerOrder).toBeCloseTo(0.6, 9);
    const sum = r.waterfall.slice(0, -1).reduce((a, w) => a + w.value, 0);
    expect(sum).toBeCloseTo(r.contributionPerOrder, 9);
  });

  it("commission marketplace calculée sur le prix TTC", () => {
    const r = calculateEcommerce({ ...base, marketplaceFeePct: 15 });
    expect(r.marketplaceFees).toBeCloseTo(9, 9);
  });

  it("produit non rentable : pas de seuil, pas de ROAS", () => {
    const r = calculateEcommerce({ ...base, purchaseCostHT: 48 });
    expect(r.contributionPerOrder).toBeLessThan(0);
    expect(r.breakEvenOrders).toBeNull();
    expect(r.minRoas).toBeNull();
  });

  it("prix nul et valeurs extrêmes", () => {
    const zero = calculateEcommerce({ ...base, priceTTC: 0 });
    expect(zero.valid).toBe(false);
    expectAllFinite(zero);
    expect(calculateEcommerce({ ...base, ordersPerMonth: 0 }).maxCacWithFixed).toBeNull();
    for (const v of EXTREMES) {
      const input = Object.fromEntries(Object.keys(base).map((k) => [k, v])) as unknown as EcommerceInput;
      expectAllFinite(calculateEcommerce(input));
    }
  });
});
