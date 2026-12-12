"use client";

import { useMemo } from "react";
import { DataTable } from "@/components/charts/data-table";
import { LazyTimeSeriesChart } from "@/components/charts/lazy";
import { InlineLegend } from "@/components/charts/legend";
import { Callout } from "@/components/ui/callout";
import { useSimulatorState } from "@/hooks/use-simulator-state";
import { calculateRentVsBuy, type RentVsBuyInput } from "@/lib/calculations/rent-vs-buy";
import { createFieldCodec } from "@/lib/utils/fields";
import { formatDuration, formatEUR, formatNumber } from "@/lib/utils/format";
import type { FieldDef, Preset } from "@/types/simulator";
import { FieldList } from "./param-field";
import { ChartCard, Insight, LiveSummary, PanelHeading, ResultHero, SimulatorShell, StatGrid } from "./shell";
import { ParamsActions, ResultActions } from "./toolbar";

type State = RentVsBuyInput & Record<string, number>;

const FIELDS: FieldDef<keyof RentVsBuyInput & string>[] = [
  { kind: "number", key: "propertyPrice", label: "Prix du bien", unit: "eur", min: 0, max: 5000000, step: 1000, decimals: 0, slider: { min: 50000, max: 900000, step: 5000 } },
  {
    kind: "number",
    key: "downPayment",
    label: "Apport personnel",
    unit: "eur",
    min: 0,
    max: 5000000,
    step: 1000,
    decimals: 0,
    slider: { max: 250000, step: 1000 },
    help: "Somme disponible au départ. À l'achat, elle finance d'abord les frais de notaire. En location, elle reste placée au rendement de l'épargne.",
  },
  {
    kind: "number",
    key: "loanRatePct",
    label: "Taux d'intérêt du crédit",
    unit: "percent",
    min: 0,
    max: 15,
    step: 0.05,
    decimals: 2,
    slider: { max: 7 },
    help: "Taux nominal annuel, hors assurance.",
  },
  { kind: "number", key: "loanYears", label: "Durée du crédit", unit: "years", min: 1, max: 30, step: 1, decimals: 0, slider: { min: 5, max: 25 } },
  {
    kind: "number",
    key: "insuranceRatePct",
    label: "Assurance emprunteur",
    unit: "percent",
    min: 0,
    max: 2,
    step: 0.01,
    decimals: 2,
    help: "Pourcentage annuel du capital emprunté. Il varie beaucoup selon l'âge, la santé et le contrat choisi.",
  },
  {
    kind: "number",
    key: "notaryFeesPct",
    label: "Frais de notaire",
    unit: "percent",
    min: 0,
    max: 15,
    step: 0.1,
    decimals: 1,
    help: "Ordre de grandeur : environ 7 à 8 % du prix dans l'ancien, 2 à 3 % dans le neuf. Demandez une estimation à votre notaire.",
  },
  { kind: "number", key: "propertyTaxAnnual", label: "Taxe foncière", unit: "eurPerYear", min: 0, max: 50000, step: 10, decimals: 0 },
  {
    kind: "number",
    key: "maintenanceAnnual",
    label: "Charges et entretien",
    unit: "eurPerYear",
    min: 0,
    max: 100000,
    step: 50,
    decimals: 0,
    help: "Charges de copropriété non récupérables, entretien courant et provision pour travaux.",
  },
  {
    kind: "number",
    key: "monthlyRent",
    label: "Loyer d'un logement équivalent",
    unit: "eurPerMonth",
    min: 0,
    max: 20000,
    step: 10,
    decimals: 0,
    slider: { min: 300, max: 3500, step: 10 },
    help: "Loyer charges comprises du même logement en location.",
  },
  { kind: "number", key: "rentGrowthPct", label: "Évolution annuelle du loyer", unit: "percent", min: -10, max: 10, step: 0.1, decimals: 1 },
  {
    kind: "number",
    key: "priceGrowthPct",
    label: "Évolution annuelle du prix immobilier",
    unit: "percent",
    min: -15,
    max: 15,
    step: 0.1,
    decimals: 1,
    slider: { min: -5, max: 6, step: 0.1 },
    help: "Personne ne peut prédire l'évolution des prix. Testez plusieurs scénarios, y compris une baisse.",
  },
  {
    kind: "number",
    key: "savingsReturnPct",
    label: "Rendement de l'épargne alternative",
    unit: "percent",
    min: -10,
    max: 15,
    step: 0.1,
    decimals: 1,
    help: "Rendement annuel net (frais et impôts déduits) de l'argent placé par celui qui dépense le moins chaque mois.",
  },
  { kind: "number", key: "horizonYears", label: "Durée de comparaison", unit: "years", min: 1, max: 40, step: 1, decimals: 0, slider: { min: 1, max: 30 } },
  {
    kind: "number",
    key: "costsGrowthPct",
    label: "Évolution annuelle des charges et de la taxe foncière",
    unit: "percent",
    min: -5,
    max: 15,
    step: 0.1,
    decimals: 1,
    advanced: true,
  },
  {
    kind: "number",
    key: "saleCostsPct",
    label: "Frais de revente",
    unit: "percent",
    min: 0,
    max: 15,
    step: 0.1,
    decimals: 1,
    advanced: true,
    help: "Frais d'agence et de diagnostics en pourcentage du prix de revente, si vous vendez à la fin de la période. Laissez 0 si vous comptez garder le bien.",
  },
];

const DEFAULTS: State = {
  propertyPrice: 280000,
  downPayment: 45000,
  loanRatePct: 3.3,
  loanYears: 25,
  insuranceRatePct: 0.25,
  notaryFeesPct: 7.5,
  propertyTaxAnnual: 1300,
  maintenanceAnnual: 2000,
  monthlyRent: 1050,
  rentGrowthPct: 1.5,
  priceGrowthPct: 1.5,
  savingsReturnPct: 3,
  horizonYears: 15,
  costsGrowthPct: 2,
  saleCostsPct: 0,
};

const PRESETS: Preset<State>[] = [
  { id: "t3", label: "Appartement familial, 15 ans", values: { ...DEFAULTS } },
  {
    id: "studio",
    label: "Studio en grande ville, 5 ans",
    values: {
      ...DEFAULTS,
      propertyPrice: 230000,
      downPayment: 30000,
      loanYears: 20,
      propertyTaxAnnual: 800,
      maintenanceAnnual: 1400,
      monthlyRent: 780,
      priceGrowthPct: 0.5,
      horizonYears: 5,
      saleCostsPct: 5,
    },
  },
  {
    id: "maison",
    label: "Maison en périphérie, 25 ans",
    values: {
      ...DEFAULTS,
      propertyPrice: 320000,
      downPayment: 60000,
      propertyTaxAnnual: 1800,
      maintenanceAnnual: 3200,
      monthlyRent: 1300,
      horizonYears: 25,
    },
  },
];

const CODEC = createFieldCodec<State>(FIELDS, DEFAULTS);

export default function RentVsBuySimulator() {
  const sim = useSimulatorState<State>({ slug: "achat-ou-location", category: "immobilier", defaults: DEFAULTS, codec: CODEC });
  const s = sim.state;
  const r = useMemo(() => calculateRentVsBuy(s), [s]);
  const buyAhead = r.difference >= 0;
  const breakEvenYear = r.breakEvenMonth !== null ? r.breakEvenMonth / 12 : null;
  const horizonLabel = `${formatNumber(s.horizonYears, 0)} an${s.horizonYears > 1 ? "s" : ""}`;

  const summary = () =>
    [
      `Acheter ou louer : comparaison sur ${horizonLabel}`,
      `Patrimoine net en achetant : ${formatEUR(r.ownerNetWorth, 0)}`,
      `Patrimoine net en louant : ${formatEUR(r.renterNetWorth, 0)}`,
      `Écart : ${formatEUR(Math.abs(r.difference), 0)} en faveur de ${buyAhead ? "l'achat" : "la location"}`,
      `Coût mensuel au départ : ${formatEUR(r.ownerFirstMonthCost, 0)} (achat) contre ${formatEUR(r.renterFirstMonthCost, 0)} (location)`,
      `Point d'équilibre : ${r.breakEvenMonth !== null ? formatDuration(r.breakEvenMonth) : "non atteint sur la période"}`,
    ].join("\n");

  const rows: { label: string; buy: string; rent: string }[] = [
    { label: "Coût mensuel au départ", buy: formatEUR(r.ownerFirstMonthCost, 0), rent: formatEUR(r.renterFirstMonthCost, 0) },
    { label: "Dépenses cumulées", buy: formatEUR(r.ownerCumulativeCost, 0), rent: formatEUR(r.renterCumulativeCost, 0) },
    { label: "Dont coûts non récupérables", buy: formatEUR(r.ownerSunkCost, 0), rent: formatEUR(r.renterSunkCost, 0) },
    { label: "Capital immobilier", buy: formatEUR(r.equityEnd, 0), rent: "—" },
    { label: "Épargne placée", buy: formatEUR(r.ownerPortfolioEnd, 0), rent: formatEUR(r.renterNetWorth, 0) },
    { label: "Patrimoine net", buy: formatEUR(r.ownerNetWorth, 0), rent: formatEUR(r.renterNetWorth, 0) },
  ];

  return (
    <SimulatorShell
      mobileSummary={{ label: buyAhead ? "Avantage achat" : "Avantage location", value: formatEUR(Math.abs(r.difference), 0) }}
      params={
        <>
          <PanelHeading id="params-title" actions={<ParamsActions presets={PRESETS} onPreset={sim.applyPreset} onReset={sim.reset} />}>
            Vos hypothèses
          </PanelHeading>
          <FieldList fields={FIELDS} values={s} onChange={(k, v) => sim.setField(k, v as number)} />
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
              label={`Avantage ${buyAhead ? "à l'achat" : "à la location"} après ${horizonLabel}`}
              value={Math.abs(r.difference)}
              format={(v) => formatEUR(v, 0)}
              caption={
                <>
                  Patrimoine net estimé : <strong className="text-foreground">{formatEUR(r.ownerNetWorth, 0)}</strong> en
                  achetant, <strong className="text-foreground">{formatEUR(r.renterNetWorth, 0)}</strong> en louant et en
                  plaçant la différence. Ce résultat dépend entièrement de vos hypothèses.
                </>
              }
            >
              <ResultActions
                slug="achat-ou-location"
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
                  label: "Point d'équilibre",
                  value: r.breakEvenMonth !== null ? formatDuration(r.breakEvenMonth) : "Non atteint",
                  hint: r.breakEvenMonth !== null ? "à partir duquel l'achat reste devant" : `sur ${horizonLabel}`,
                  emphasis: true,
                },
                { label: "Mensualité du crédit", value: formatEUR(r.monthlyPayment, 0), hint: `+ ${formatEUR(r.monthlyInsurance, 0)} d'assurance` },
                { label: "Montant emprunté", value: formatEUR(r.loanAmount, 0), hint: `dont ${formatEUR(r.notaryFees, 0)} de frais de notaire financés` },
                { label: "Intérêts payés sur la période", value: formatEUR(r.totalInterest, 0) },
              ]}
            />

            <ChartCard title="Comparaison sur la période" description={`Au bout de ${horizonLabel}, à budget mensuel égal`}>
              <div className="overflow-x-auto">
                <table className="tabular w-full min-w-[360px] text-sm">
                  <thead>
                    <tr className="border-b border-border text-xs text-muted-foreground">
                      <th scope="col" className="py-2 pr-2 text-left font-medium">
                        <span className="sr-only">Indicateur</span>
                      </th>
                      <th scope="col" className="px-2 py-2 text-right font-medium">Acheter</th>
                      <th scope="col" className="py-2 pl-2 text-right font-medium">Louer</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row, i) => (
                      <tr key={row.label} className={i === rows.length - 1 ? "font-semibold" : "border-b border-border"}>
                        <th scope="row" className="py-2.5 pr-2 text-left font-normal text-foreground/85">
                          {row.label}
                        </th>
                        <td className="px-2 py-2.5 text-right">{row.buy}</td>
                        <td className="py-2.5 pl-2 text-right">{row.rent}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </ChartCard>

            <ChartCard title="Évolution du patrimoine net" description="Valeur du bien moins le capital restant dû, plus l'épargne placée">
              <div className="mb-3">
                <InlineLegend
                  items={[
                    { label: "En achetant", color: "var(--chart-1)" },
                    { label: "En louant", color: "var(--chart-3)" },
                  ]}
                />
              </div>
              <LazyTimeSeriesChart
                data={[
                  { year: 0, owner: s.downPayment - r.notaryFees - (s.propertyPrice * s.saleCostsPct) / 100, renter: s.downPayment },
                  ...r.years.map((y) => ({ year: y.year, owner: y.ownerNetWorth, renter: y.renterNetWorth })),
                ]}
                xKey="year"
                referenceX={breakEvenYear !== null && breakEvenYear > 0.05 ? Math.round(breakEvenYear * 10) / 10 : null}
                series={[
                  { key: "owner", label: "En achetant", color: "var(--chart-1)", type: "line" },
                  { key: "renter", label: "En louant", color: "var(--chart-3)", type: "line" },
                ]}
              />
              <DataTable
                caption="Patrimoine net par année"
                columns={["Année", "En achetant", "En louant", "Capital restant dû"]}
                rows={r.years.map((y) => [
                  formatNumber(y.year, y.year % 1 ? 1 : 0),
                  formatEUR(y.ownerNetWorth, 0),
                  formatEUR(y.renterNetWorth, 0),
                  formatEUR(y.remainingPrincipal, 0),
                ])}
              />
            </ChartCard>

            <Insight>
              <p>
                {r.breakEvenMonth !== null ? (
                  <>
                    Avec ces hypothèses, l&apos;achat rattrape les frais d&apos;acquisition et passe devant la location au
                    bout de <strong>{formatDuration(r.breakEvenMonth)}</strong>. Si vous pensez revendre avant, la location
                    reste plus intéressante.
                  </>
                ) : (
                  <>
                    Avec ces hypothèses, l&apos;achat ne rattrape pas la location sur {horizonLabel}. Allongez la durée de
                    comparaison ou modifiez les hypothèses pour voir à partir de quand la situation s&apos;inverse.
                  </>
                )}
              </p>
              <p>
                Le résultat est surtout sensible à trois paramètres : l&apos;évolution du prix du bien, le rendement de
                l&apos;épargne et la durée pendant laquelle vous resterez dans le logement. Faites-les varier avant de
                conclure.
              </p>
            </Insight>
            <LiveSummary text={`Après ${horizonLabel} : ${formatEUR(r.ownerNetWorth, 0)} en achetant, ${formatEUR(r.renterNetWorth, 0)} en louant.`} />
          </>
        )
      }
    />
  );
}
