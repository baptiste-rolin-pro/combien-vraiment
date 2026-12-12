import { finite, nonNegative, safeDiv } from "@/lib/utils/math";

/**
 * Coût réel d'une voiture (coût économique de possession).
 *
 * Principe : le prix d'achat n'est pas une dépense « perdue » en totalité ; seule la décote
 * (prix d'achat − valeur de revente) l'est. Le capital emprunté n'est pas compté une seconde fois :
 * seul le coût des intérêts du financement est ajouté.
 *
 *   décote            = prix d'achat − valeur de revente
 *   énergie / an      = km annuels × consommation / 100 × prix du carburant
 *   frais récurrents  = énergie + assurance × 12 + entretien + stationnement × 12 + péages + autres
 *   coût total        = décote + intérêts + frais récurrents × durée
 *   coût mensuel      = coût total / (durée × 12)
 *   coût au km        = coût total / (km annuels × durée)
 */

export interface CarCostInput {
  purchasePrice: number;
  /** Durée de détention en années. */
  years: number;
  resaleValue: number;
  annualKm: number;
  /** Litres (ou kWh) aux 100 km. */
  consumption: number;
  /** Prix par litre (ou par kWh). */
  fuelPrice: number;
  insuranceMonthly: number;
  maintenanceAnnual: number;
  parkingMonthly: number;
  tollsAnnual: number;
  otherAnnual: number;
  /** Coût total des intérêts du crédit sur toute sa durée (0 si achat comptant). */
  financingInterest: number;
}

export type CarCostKey =
  | "depreciation"
  | "fuel"
  | "insurance"
  | "maintenance"
  | "parking"
  | "tolls"
  | "other"
  | "interest";

export interface CarCostBreakdownItem {
  key: CarCostKey;
  label: string;
  /** Montant sur toute la durée de détention. */
  total: number;
  /** Équivalent mensuel. */
  monthly: number;
  /** Part du coût total, en pourcent. */
  sharePct: number;
}

export interface CarCostResult {
  valid: boolean;
  monthlyCost: number;
  annualCost: number;
  totalCost: number;
  costPerKm: number | null;
  depreciation: number;
  depreciationPct: number | null;
  annualRecurring: number;
  annualFuel: number;
  breakdown: CarCostBreakdownItem[];
  /** Coût cumulé à la fin de chaque année (décote et intérêts répartis linéairement). */
  projection: { year: number; cumulative: number; recurring: number; capital: number }[];
  warnings: string[];
}

const LABELS: Record<CarCostKey, string> = {
  depreciation: "Décote",
  fuel: "Carburant / énergie",
  insurance: "Assurance",
  maintenance: "Entretien",
  parking: "Stationnement",
  tolls: "Péages",
  other: "Autres dépenses",
  interest: "Intérêts du crédit",
};

export function calculateCarCost(raw: CarCostInput): CarCostResult {
  const price = nonNegative(finite(raw.purchasePrice));
  /** Bornée à 50 ans pour limiter la taille de la projection. */
  const years = Math.min(nonNegative(finite(raw.years)), 50);
  const resale = nonNegative(finite(raw.resaleValue));
  const km = nonNegative(finite(raw.annualKm));
  const consumption = nonNegative(finite(raw.consumption));
  const fuelPrice = nonNegative(finite(raw.fuelPrice));
  const warnings: string[] = [];

  if (years <= 0) {
    return {
      valid: false,
      monthlyCost: 0,
      annualCost: 0,
      totalCost: 0,
      costPerKm: null,
      depreciation: 0,
      depreciationPct: null,
      annualRecurring: 0,
      annualFuel: 0,
      breakdown: [],
      projection: [],
      warnings: ["Indiquez une durée de détention supérieure à zéro."],
    };
  }

  if (resale > price) {
    warnings.push(
      "La valeur de revente dépasse le prix d'achat : la décote est négative, ce qui est rare en pratique.",
    );
  }

  const depreciation = price - resale;
  const annualFuel = (km * consumption * fuelPrice) / 100;
  const annual = {
    fuel: annualFuel,
    insurance: nonNegative(finite(raw.insuranceMonthly)) * 12,
    maintenance: nonNegative(finite(raw.maintenanceAnnual)),
    parking: nonNegative(finite(raw.parkingMonthly)) * 12,
    tolls: nonNegative(finite(raw.tollsAnnual)),
    other: nonNegative(finite(raw.otherAnnual)),
  };
  const interest = nonNegative(finite(raw.financingInterest));
  const annualRecurring =
    annual.fuel + annual.insurance + annual.maintenance + annual.parking + annual.tolls + annual.other;

  const totals: Record<CarCostKey, number> = {
    depreciation,
    fuel: annual.fuel * years,
    insurance: annual.insurance * years,
    maintenance: annual.maintenance * years,
    parking: annual.parking * years,
    tolls: annual.tolls * years,
    other: annual.other * years,
    interest,
  };

  const totalCost = depreciation + interest + annualRecurring * years;
  const months = years * 12;
  const monthlyCost = totalCost / months;
  const annualCost = totalCost / years;
  const costPerKm = safeDiv(totalCost, km * years);

  const positiveTotal = Object.values(totals).reduce((a, v) => a + Math.max(0, v), 0);
  const breakdown: CarCostBreakdownItem[] = (Object.keys(totals) as CarCostKey[])
    .map((key) => ({
      key,
      label: LABELS[key],
      total: totals[key],
      monthly: totals[key] / months,
      sharePct: (safeDiv(Math.max(0, totals[key]), positiveTotal) ?? 0) * 100,
    }))
    .filter((item) => item.total !== 0)
    .sort((a, b) => b.total - a.total);

  const projection: CarCostResult["projection"] = [];
  const steps = Math.ceil(years);
  for (let i = 1; i <= steps; i++) {
    const t = Math.min(i, years);
    const capital = ((depreciation + interest) * t) / years;
    const recurring = annualRecurring * t;
    projection.push({ year: t, cumulative: capital + recurring, recurring, capital });
  }

  return {
    valid: true,
    monthlyCost,
    annualCost,
    totalCost,
    costPerKm,
    depreciation,
    depreciationPct: price > 0 ? (depreciation / price) * 100 : null,
    annualRecurring,
    annualFuel,
    breakdown,
    projection,
    warnings,
  };
}
