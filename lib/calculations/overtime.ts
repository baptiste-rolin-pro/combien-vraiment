import { finite, nonNegative, safeDiv } from "@/lib/utils/math";

/**
 * Heures supplémentaires d'un salarié à temps plein (durée légale : 35 h / semaine).
 *
 * 1. Heures déjà comprises dans le contrat : si la durée contractuelle dépasse 35 h, le salaire de
 *    référence rémunère déjà des heures supplémentaires « structurelles » majorées.
 *    Heures équivalentes / semaine = min(D, 35) + min(max(D − 35, 0), 8) × (1 + m1) + max(D − 43, 0) × (1 + m2)
 *    Taux horaire brut = salaire brut / (heures équivalentes × 52 / 12)
 *
 * 2. Heures supplémentaires ajoutées (au-delà du contrat), sur le mois :
 *    - mode « manual » : l'utilisateur répartit lui-même les heures à m1 et à m2 ;
 *    - mode « auto »   : les heures sont réparties uniformément sur les semaines du mois (52/12),
 *      les 8 premières heures au-delà de 35 h chaque semaine sont majorées à m1, les suivantes à m2
 *      (en tenant compte des heures structurelles déjà consommées).
 *    Brut HS = taux horaire × (h1 × (1 + m1) + h2 × (1 + m2))
 *
 * 3. Net estimé (avant prélèvement à la source) :
 *    net salaire = brut × coefficient net/brut
 *    net HS      = brut HS × min(1, coefficient + réduction de cotisations salariales)
 */

export const WEEKS_PER_MONTH = 52 / 12;
export const LEGAL_WEEKLY_HOURS = 35;
/** Nombre d'heures majorées au premier taux par semaine (à défaut d'accord : de la 36e à la 43e). */
export const FIRST_TIER_HOURS = 8;
/** Contingent annuel réglementaire à défaut d'accord collectif (Code du travail). */
export const ANNUAL_QUOTA_HOURS = 220;
/** Plafond annuel d'exonération d'impôt sur le revenu des heures supplémentaires (net imposable). */
export const TAX_EXEMPTION_CAP = 7500;

export type OvertimeSplitMode = "auto" | "manual";

export interface OvertimeInput {
  grossMonthly: number;
  weeklyHours: number;
  splitMode: OvertimeSplitMode;
  /** Total des heures supplémentaires ajoutées dans le mois (mode auto). */
  extraHours: number;
  /** Heures ajoutées majorées au premier taux (mode manuel). */
  hoursTier1: number;
  /** Heures ajoutées majorées au second taux (mode manuel). */
  hoursTier2: number;
  tier1RatePct: number;
  tier2RatePct: number;
  netCoefficient: number;
  /** Réduction de cotisations salariales applicable aux HS (en %), 0 pour l'ignorer. */
  employeeReductionPct: number;
  monthsPerYear: number;
}

export interface OvertimeResult {
  valid: boolean;
  error?: string;
  hourlyRate: number;
  structuralHoursMonthly: number;
  hoursTier1: number;
  hoursTier2: number;
  totalExtraHours: number;
  overtimeGross: number;
  overtimeNet: number;
  baseNet: number;
  totalGross: number;
  totalNet: number;
  annualGainNet: number;
  annualGainGross: number;
  annualExtraHours: number;
  overtimeNetCoefficient: number;
  warnings: string[];
}

export function equivalentWeeklyHours(weeklyHours: number, tier1: number, tier2: number): number {
  const d = nonNegative(weeklyHours);
  const base = Math.min(d, LEGAL_WEEKLY_HOURS);
  const first = Math.min(Math.max(d - LEGAL_WEEKLY_HOURS, 0), FIRST_TIER_HOURS);
  const second = Math.max(d - LEGAL_WEEKLY_HOURS - FIRST_TIER_HOURS, 0);
  return base + first * (1 + tier1) + second * (1 + tier2);
}

export function calculateOvertime(raw: OvertimeInput): OvertimeResult {
  const gross = nonNegative(finite(raw.grossMonthly));
  const weekly = nonNegative(finite(raw.weeklyHours));
  const m1 = nonNegative(finite(raw.tier1RatePct)) / 100;
  const m2 = nonNegative(finite(raw.tier2RatePct)) / 100;
  const coef = Math.min(nonNegative(finite(raw.netCoefficient)), 1);
  const reduction = nonNegative(finite(raw.employeeReductionPct)) / 100;
  const monthsPerYear = Math.min(nonNegative(finite(raw.monthsPerYear)), 12);
  const warnings: string[] = [];

  const equivalentMonthly = equivalentWeeklyHours(weekly, m1, m2) * WEEKS_PER_MONTH;
  const hourlyRate = safeDiv(gross, equivalentMonthly);

  const base = {
    hourlyRate: 0,
    structuralHoursMonthly: 0,
    hoursTier1: 0,
    hoursTier2: 0,
    totalExtraHours: 0,
    overtimeGross: 0,
    overtimeNet: 0,
    baseNet: 0,
    totalGross: 0,
    totalNet: 0,
    annualGainNet: 0,
    annualGainGross: 0,
    annualExtraHours: 0,
    overtimeNetCoefficient: 0,
    warnings,
  };

  if (hourlyRate === null) {
    return {
      ...base,
      valid: false,
      error: "Indiquez une durée hebdomadaire contractuelle supérieure à zéro.",
    };
  }

  const structuralWeekly = Math.max(weekly - LEGAL_WEEKLY_HOURS, 0);
  let h1: number;
  let h2: number;

  if (raw.splitMode === "auto") {
    const extra = nonNegative(finite(raw.extraHours));
    const extraWeekly = extra / WEEKS_PER_MONTH;
    const tier1Slots = Math.max(FIRST_TIER_HOURS - structuralWeekly, 0);
    // Une durée contractuelle inférieure à 35 h : les heures jusqu'à 35 h seraient des heures
    // complémentaires, hors du champ de ce simulateur — elles sont traitées ici comme des HS.
    const tier1Weekly = Math.min(extraWeekly, tier1Slots);
    h1 = tier1Weekly * WEEKS_PER_MONTH;
    h2 = (extraWeekly - tier1Weekly) * WEEKS_PER_MONTH;
  } else {
    h1 = nonNegative(finite(raw.hoursTier1));
    h2 = nonNegative(finite(raw.hoursTier2));
  }

  if (weekly < LEGAL_WEEKLY_HOURS) {
    warnings.push(
      "Votre durée contractuelle est inférieure à 35 h : les heures effectuées jusqu'à 35 h sont en principe des heures complémentaires (temps partiel), dont les règles de majoration diffèrent.",
    );
  }

  const overtimeGross = hourlyRate * (h1 * (1 + m1) + h2 * (1 + m2));
  const overtimeNetCoefficient = Math.min(1, coef + reduction);
  const overtimeNet = overtimeGross * overtimeNetCoefficient;
  const baseNet = gross * coef;
  const totalExtraHours = h1 + h2;
  const annualExtraHours = (totalExtraHours + structuralWeekly * WEEKS_PER_MONTH) * monthsPerYear;
  const annualGainNet = overtimeNet * monthsPerYear;

  if (annualExtraHours > ANNUAL_QUOTA_HOURS) {
    warnings.push(
      `Sur un an, le total d'heures supplémentaires (${Math.round(annualExtraHours)} h, heures structurelles comprises) dépasse le contingent réglementaire de ${ANNUAL_QUOTA_HOURS} h applicable à défaut d'accord : des contreparties obligatoires en repos s'appliquent au-delà.`,
    );
  }
  if (annualGainNet > TAX_EXEMPTION_CAP) {
    warnings.push(
      `Le montant net annuel estimé dépasse ${TAX_EXEMPTION_CAP.toLocaleString("fr-FR")} € : la part au-delà de ce plafond est soumise à l'impôt sur le revenu.`,
    );
  }

  return {
    valid: true,
    hourlyRate,
    structuralHoursMonthly: structuralWeekly * WEEKS_PER_MONTH,
    hoursTier1: h1,
    hoursTier2: h2,
    totalExtraHours,
    overtimeGross,
    overtimeNet,
    baseNet,
    totalGross: gross + overtimeGross,
    totalNet: baseNet + overtimeNet,
    annualGainNet,
    annualGainGross: overtimeGross * monthsPerYear,
    annualExtraHours,
    overtimeNetCoefficient,
    warnings,
  };
}
