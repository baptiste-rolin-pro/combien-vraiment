"use client";

import { useMemo } from "react";
import { StackedBar } from "@/components/charts/bars";
import { Callout } from "@/components/ui/callout";
import { useSimulatorState } from "@/hooks/use-simulator-state";
import { calculateFreelance, type FreelanceBase } from "@/lib/calculations/freelance";
import { createFieldCodec } from "@/lib/utils/fields";
import { formatEUR, formatNumber, formatPercent } from "@/lib/utils/format";
import type { FieldDef, Preset } from "@/types/simulator";
import { FieldList } from "./param-field";
import { ChartCard, Insight, LiveSummary, PanelHeading, ResultHero, SimulatorShell, StatGrid } from "./shell";
import { ParamsActions, ResultActions } from "./toolbar";

/** Plafond de chiffre d'affaires du régime micro pour les prestations de services (2026). */
const MICRO_SERVICES_CAP = 83600;

type State = {
  netMonthlyTarget: number;
  base: FreelanceBase;
  socialRatePct: number;
  taxRatePct: number;
  monthlyExpenses: number;
  billableDaysPerMonth: number;
  monthsWorked: number;
  safetyMarginPct: number;
};

const FIELDS: FieldDef<keyof State>[] = [
  {
    kind: "number",
    key: "netMonthlyTarget",
    label: "Revenu net mensuel souhaité",
    unit: "eurPerMonth",
    min: 0,
    max: 50000,
    step: 50,
    decimals: 0,
    slider: { max: 10000 },
    help: "Ce que vous voulez percevoir chaque mois, sur 12 mois, après cotisations sociales et impôt sur le revenu.",
  },
  {
    kind: "select",
    key: "base",
    label: "Base des cotisations et de l'impôt",
    options: [
      { value: "revenue", label: "Chiffre d'affaires (micro)" },
      { value: "profit", label: "Bénéfice (régime réel)" },
    ],
    help: "En micro-entreprise, cotisations et versement libératoire sont des pourcentages du chiffre d'affaires. Au régime réel ou en société, ils dépendent du bénéfice, après déduction des charges.",
  },
  {
    kind: "number",
    key: "socialRatePct",
    label: "Taux de cotisations sociales",
    unit: "percent",
    min: 0,
    max: 90,
    step: 0.1,
    decimals: 2,
    slider: { max: 60 },
    help: "Micro-entreprise : 25,6 % en 2026 pour les prestations de services libérales (BNC) relevant de la Sécurité sociale des indépendants, 21,2 % pour les prestations commerciales ou artisanales (BIC). Régime réel : estimation en pourcentage du bénéfice, à valider avec un expert-comptable.",
  },
  {
    kind: "number",
    key: "taxRatePct",
    label: "Taux d'imposition effectif estimé",
    unit: "percent",
    min: 0,
    max: 60,
    step: 0.1,
    decimals: 2,
    slider: { max: 45 },
    help: "Avec le versement libératoire en micro-entreprise : 2,2 % du chiffre d'affaires pour les BNC, 1,7 % pour les prestations BIC. Sinon, indiquez votre taux moyen d'imposition estimé (et non votre tranche marginale).",
  },
  {
    kind: "number",
    key: "monthlyExpenses",
    label: "Charges professionnelles",
    unit: "eurPerMonth",
    min: 0,
    max: 50000,
    step: 10,
    decimals: 0,
    slider: { max: 3000 },
    help: "Logiciels, matériel, assurance responsabilité civile professionnelle, comptable, coworking, déplacements, formation.",
  },
  {
    kind: "number",
    key: "billableDaysPerMonth",
    label: "Jours facturables par mois",
    unit: "days",
    min: 0,
    max: 23,
    step: 0.5,
    decimals: 1,
    slider: { max: 22 },
    help: "Jours réellement facturés, hors prospection, gestion administrative, formation et congés. Mieux vaut une hypothèse prudente.",
  },
  {
    kind: "number",
    key: "monthsWorked",
    label: "Mois travaillés par an",
    unit: "months",
    min: 1,
    max: 12,
    step: 0.5,
    decimals: 1,
    slider: { min: 6, max: 12 },
    help: "Mois facturés dans l'année, hors congés et périodes sans mission.",
  },
  {
    kind: "number",
    key: "safetyMarginPct",
    label: "Marge de sécurité",
    unit: "percent",
    min: 0,
    max: 100,
    step: 1,
    decimals: 0,
    slider: { max: 50 },
    help: "Coussin pour absorber l'absence de missions, les impayés et le fait de ne plus avoir de congés payés ni d'assurance chômage salariale.",
  },
];

const DEFAULTS: State = {
  netMonthlyTarget: 3000,
  base: "revenue",
  socialRatePct: 25.6,
  taxRatePct: 2.2,
  monthlyExpenses: 250,
  billableDaysPerMonth: 16,
  monthsWorked: 11,
  safetyMarginPct: 15,
};

const PRESETS: Preset<State>[] = [
  {
    id: "micro-bnc",
    label: "Consultant en micro-entreprise (BNC)",
    values: { ...DEFAULTS },
  },
  {
    id: "micro-bic",
    label: "Prestataire BIC en micro-entreprise",
    values: { ...DEFAULTS, socialRatePct: 21.2, taxRatePct: 1.7, netMonthlyTarget: 2500, billableDaysPerMonth: 15 },
  },
  {
    id: "reel",
    label: "Indépendant au régime réel (taux d'exemple)",
    values: {
      netMonthlyTarget: 4500,
      base: "profit",
      socialRatePct: 40,
      taxRatePct: 12,
      monthlyExpenses: 600,
      billableDaysPerMonth: 17,
      monthsWorked: 11,
      safetyMarginPct: 15,
    },
  },
];

const CODEC = createFieldCodec<State>(FIELDS, DEFAULTS);

export default function FreelanceSimulator() {
  const sim = useSimulatorState<State>({ slug: "salaire-freelance", category: "entrepreneuriat", defaults: DEFAULTS, codec: CODEC });
  const s = sim.state;
  const r = useMemo(() => calculateFreelance(s), [s]);
  const keptPer100 = r.annualRevenue > 0 ? (r.split.net / r.annualRevenue) * 100 : 0;
  const overMicroCap = s.base === "revenue" && r.annualRevenueWithMargin > MICRO_SERVICES_CAP;

  const summary = () =>
    [
      "Chiffre d'affaires nécessaire en freelance",
      `Revenu net visé : ${formatEUR(s.netMonthlyTarget, 0)} par mois`,
      `CA annuel nécessaire : ${formatEUR(r.annualRevenue, 0)}`,
      `CA mensuel moyen : ${formatEUR(r.monthlyRevenueAverage, 0)}`,
      `TJM minimum : ${formatEUR(r.dailyRate, 0)}`,
      `Objectif avec marge de ${formatPercent(s.safetyMarginPct, 0)} : ${formatEUR(r.annualRevenueWithMargin, 0)} par an, ${formatEUR(r.dailyRateWithMargin, 0)} par jour`,
    ].join("\n");

  return (
    <SimulatorShell
      mobileSummary={{ label: "TJM minimum", value: formatEUR(r.dailyRate, 0) }}
      params={
        <>
          <PanelHeading id="params-title" actions={<ParamsActions presets={PRESETS} onPreset={sim.applyPreset} onReset={sim.reset} />}>
            Votre objectif
          </PanelHeading>
          <FieldList fields={FIELDS} values={s} onChange={(k, v) => sim.setField(k, v as never)} />
        </>
      }
      results={
        !r.valid ? (
          <Callout tone="warning" role="alert">
            {r.error}
          </Callout>
        ) : (
          <>
            <ResultHero
              label="Chiffre d'affaires annuel nécessaire"
              value={r.annualRevenue}
              format={(v) => formatEUR(v, 0)}
              caption={
                <>
                  Soit <strong className="text-foreground">{formatEUR(r.monthlyRevenueAverage, 0)} par mois</strong> en
                  moyenne sur l&apos;année, ou {formatEUR(r.monthlyRevenuePerWorkedMonth, 0)} par mois travaillé, hors
                  TVA et hors marge de sécurité.
                </>
              }
            >
              <ResultActions
                slug="salaire-freelance"
                getSummary={summary}
                buildShareUrl={sim.buildShareUrl}
                saveEnabled={sim.saveEnabled}
                onToggleSave={sim.toggleSave}
                source={sim.source}
              />
            </ResultHero>

            <StatGrid
              items={[
                {
                  label: "Tarif journalier minimum",
                  value: r.dailyRate === null ? "—" : formatEUR(r.dailyRate, 0),
                  hint: `${formatNumber(r.billableDaysPerYear, 0)} jours facturés par an`,
                  emphasis: true,
                },
                {
                  label: `Tarif journalier avec ${formatPercent(s.safetyMarginPct, 0)} de marge`,
                  value: r.dailyRateWithMargin === null ? "—" : formatEUR(r.dailyRateWithMargin, 0),
                },
                { label: "Objectif annuel avec marge", value: formatEUR(r.annualRevenueWithMargin, 0) },
                { label: "Objectif mensuel avec marge", value: formatEUR(r.monthlyRevenueWithMargin, 0), hint: "moyenne sur 12 mois" },
              ]}
            />

            {r.dailyRate === null ? (
              <Callout tone="warning">Indiquez au moins un jour facturable pour calculer un tarif journalier.</Callout>
            ) : null}
            {overMicroCap ? (
              <Callout tone="warning">
                Cet objectif dépasse le plafond de chiffre d&apos;affaires du régime micro pour les prestations de
                services ({formatEUR(MICRO_SERVICES_CAP, 0)} en 2026). Au-delà, un autre régime s&apos;applique :
                comparez avec la base « Bénéfice (régime réel) ».
              </Callout>
            ) : null}

            <ChartCard title="Où va votre chiffre d'affaires" description="Répartition annuelle, hors marge de sécurité">
              <StackedBar
                label="Répartition du chiffre d'affaires annuel"
                items={[
                  { key: "net", label: "Revenu disponible", value: r.split.net, color: "var(--chart-2)" },
                  { key: "social", label: "Cotisations sociales", value: r.split.social, color: "var(--chart-1)" },
                  { key: "tax", label: "Impôt sur le revenu", value: r.split.tax, color: "var(--chart-3)" },
                  { key: "expenses", label: "Charges professionnelles", value: r.split.expenses, color: "var(--chart-4)" },
                ]}
              />
            </ChartCard>

            <Insight>
              <p>
                Sur 100 € facturés, vous conservez environ <strong>{formatNumber(keptPer100, 0)} €</strong> une fois
                les cotisations, l&apos;impôt et vos charges payés.
              </p>
              <p>
                Un salarié ne facture pas ses congés, mais il est payé pendant ceux-ci. En freelance, vos{" "}
                {formatNumber(r.billableDaysPerYear, 0)} jours facturés doivent financer toute l&apos;année : c&apos;est
                pourquoi le tarif journalier paraît souvent élevé comparé à un salaire divisé par 22 jours.
              </p>
            </Insight>
            <LiveSummary text={`Chiffre d'affaires nécessaire : ${formatEUR(r.annualRevenue, 0)} par an. Tarif journalier minimum : ${formatEUR(r.dailyRate, 0)}.`} />
          </>
        )
      }
    />
  );
}
