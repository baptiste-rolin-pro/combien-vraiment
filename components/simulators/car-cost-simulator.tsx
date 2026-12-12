"use client";

import { useMemo } from "react";
import { DataTable } from "@/components/charts/data-table";
import { LazyDonutChart, LazyTimeSeriesChart } from "@/components/charts/lazy";
import { InlineLegend } from "@/components/charts/legend";
import { foldSlices } from "@/components/charts/palette";
import { Callout } from "@/components/ui/callout";
import { useSimulatorState } from "@/hooks/use-simulator-state";
import { calculateCarCost, type CarCostInput } from "@/lib/calculations/car-cost";
import { createFieldCodec } from "@/lib/utils/fields";
import { formatEUR, formatNumber, formatPercent } from "@/lib/utils/format";
import type { FieldDef, Preset } from "@/types/simulator";
import { BreakdownList } from "./breakdown-list";
import { FieldList } from "./param-field";
import { ChartCard, Insight, LiveSummary, PanelHeading, ResultHero, SimulatorShell, StatGrid } from "./shell";
import { ParamsActions, ResultActions } from "./toolbar";

type State = CarCostInput & Record<string, number>;

const FIELDS: FieldDef<keyof CarCostInput & string>[] = [
  {
    kind: "number",
    key: "purchasePrice",
    label: "Prix d'achat",
    unit: "eur",
    min: 0,
    max: 500000,
    step: 500,
    decimals: 0,
    slider: { max: 80000 },
    help: "Prix payé, frais de mise à la route inclus. Si vous empruntez, indiquez le prix total : seuls les intérêts sont ajoutés plus bas.",
  },
  {
    kind: "number",
    key: "years",
    label: "Durée de détention",
    unit: "years",
    min: 0.5,
    max: 30,
    step: 0.5,
    decimals: 1,
    slider: { min: 1, max: 15 },
  },
  {
    kind: "number",
    key: "resaleValue",
    label: "Valeur estimée à la revente",
    unit: "eur",
    min: 0,
    max: 500000,
    step: 500,
    decimals: 0,
    slider: { max: 60000 },
    help: "Prix auquel vous pensez revendre le véhicule à la fin de la période. Consultez les annonces de modèles équivalents pour l'estimer.",
  },
  {
    kind: "number",
    key: "annualKm",
    label: "Kilométrage annuel",
    unit: "km",
    min: 0,
    max: 200000,
    step: 500,
    decimals: 0,
    slider: { max: 50000 },
  },
  {
    kind: "number",
    key: "consumption",
    label: "Consommation moyenne",
    unit: "l100",
    min: 0,
    max: 40,
    step: 0.1,
    decimals: 1,
    slider: { max: 15 },
    help: "Pour un véhicule électrique, indiquez la consommation en kWh aux 100 km, et le prix du kWh dans le champ suivant.",
  },
  {
    kind: "number",
    key: "fuelPrice",
    label: "Prix du carburant",
    unit: "eurPerL",
    min: 0,
    max: 5,
    step: 0.01,
    decimals: 3,
    slider: { max: 3 },
    help: "Prix moyen au litre (ou au kWh pour un véhicule électrique).",
  },
  {
    kind: "number",
    key: "insuranceMonthly",
    label: "Assurance",
    unit: "eurPerMonth",
    min: 0,
    max: 1000,
    step: 1,
    decimals: 2,
    slider: { max: 200 },
  },
  {
    kind: "number",
    key: "maintenanceAnnual",
    label: "Entretien annuel",
    unit: "eurPerYear",
    min: 0,
    max: 20000,
    step: 10,
    decimals: 0,
    slider: { max: 3000 },
    help: "Révisions, pneus, freins, contrôle technique, réparations courantes, moyennés sur une année.",
  },
  {
    kind: "number",
    key: "financingInterest",
    label: "Coût total des intérêts du crédit",
    unit: "eur",
    min: 0,
    max: 200000,
    step: 50,
    decimals: 0,
    help: "Indiqué dans votre offre de prêt (coût total du crédit, hors capital emprunté). Laissez 0 pour un achat comptant. Le capital remboursé n'est pas ajouté : il correspond au prix d'achat, déjà pris en compte via la décote.",
  },
  {
    kind: "number",
    key: "parkingMonthly",
    label: "Stationnement",
    unit: "eurPerMonth",
    min: 0,
    max: 2000,
    step: 5,
    decimals: 0,
    advanced: true,
    help: "Place de parking, abonnement de stationnement résidentiel, parkings payants réguliers.",
  },
  {
    kind: "number",
    key: "tollsAnnual",
    label: "Péages",
    unit: "eurPerYear",
    min: 0,
    max: 20000,
    step: 10,
    decimals: 0,
    advanced: true,
  },
  {
    kind: "number",
    key: "otherAnnual",
    label: "Autres dépenses",
    unit: "eurPerYear",
    min: 0,
    max: 20000,
    step: 10,
    decimals: 0,
    advanced: true,
    help: "Lavage, accessoires, amendes, carte grise répartie sur la durée de détention, etc.",
  },
];

const DEFAULTS: State = {
  purchasePrice: 22000,
  years: 6,
  resaleValue: 9000,
  annualKm: 13000,
  consumption: 6,
  fuelPrice: 1.75,
  insuranceMonthly: 55,
  maintenanceAnnual: 700,
  financingInterest: 1800,
  parkingMonthly: 0,
  tollsAnnual: 120,
  otherAnnual: 250,
};

const PRESETS: Preset<State>[] = [
  {
    id: "occasion",
    label: "Citadine d'occasion, achat comptant",
    values: {
      purchasePrice: 11000,
      years: 5,
      resaleValue: 5500,
      annualKm: 10000,
      consumption: 5.5,
      fuelPrice: 1.75,
      insuranceMonthly: 40,
      maintenanceAnnual: 650,
      financingInterest: 0,
      parkingMonthly: 0,
      tollsAnnual: 50,
      otherAnnual: 200,
    },
  },
  {
    id: "suv",
    label: "SUV neuf financé à crédit",
    values: {
      purchasePrice: 38000,
      years: 5,
      resaleValue: 19000,
      annualKm: 15000,
      consumption: 7.2,
      fuelPrice: 1.8,
      insuranceMonthly: 85,
      maintenanceAnnual: 900,
      financingInterest: 4500,
      parkingMonthly: 0,
      tollsAnnual: 300,
      otherAnnual: 400,
    },
  },
  {
    id: "electrique",
    label: "Électrique neuve, recharge à domicile",
    values: {
      purchasePrice: 34000,
      years: 6,
      resaleValue: 13000,
      annualKm: 14000,
      consumption: 17,
      fuelPrice: 0.25,
      insuranceMonthly: 70,
      maintenanceAnnual: 450,
      financingInterest: 3000,
      parkingMonthly: 0,
      tollsAnnual: 150,
      otherAnnual: 200,
    },
  },
];

const CODEC = createFieldCodec<State>(FIELDS, DEFAULTS);

export default function CarCostSimulator() {
  const sim = useSimulatorState<State>({ slug: "cout-voiture", category: "automobile", defaults: DEFAULTS, codec: CODEC });
  const r = useMemo(() => calculateCarCost(sim.state), [sim.state]);
  const s = sim.state;

  const slices = foldSlices(r.breakdown.filter((b) => b.total > 0).map((b) => ({ key: b.key, label: b.label, value: b.total })));
  const shareByKey = new Map(r.breakdown.map((b) => [b.key, b]));
  const top = r.breakdown[0];
  const commute = r.costPerKm !== null ? r.costPerKm * 20 * 220 : null;

  const summary = () =>
    [
      "Coût réel de ma voiture",
      `Coût mensuel : ${formatEUR(r.monthlyCost, 0)}`,
      `Coût annuel : ${formatEUR(r.annualCost, 0)}`,
      `Coût total sur ${formatNumber(s.years, 1)} ans : ${formatEUR(r.totalCost, 0)}`,
      `Coût au kilomètre : ${formatEUR(r.costPerKm, 2)}`,
      `Décote : ${formatEUR(r.depreciation, 0)}`,
      ...r.breakdown.map((b) => `- ${b.label} : ${formatEUR(b.total, 0)} (${formatPercent(b.sharePct, 0)})`),
    ].join("\n");

  return (
    <SimulatorShell
      mobileSummary={{ label: "Coût réel par mois", value: formatEUR(r.monthlyCost, 0) }}
      params={
        <>
          <PanelHeading id="params-title" actions={<ParamsActions presets={PRESETS} onPreset={sim.applyPreset} onReset={sim.reset} />}>
            Votre véhicule
          </PanelHeading>
          <FieldList fields={FIELDS} values={s} onChange={(k, v) => sim.setField(k, v as number)} />
        </>
      }
      results={
        !r.valid ? (
          <Callout tone="warning" role="alert">
            {r.warnings[0]}
          </Callout>
        ) : (
          <>
            <ResultHero
              label="Coût réel par mois"
              value={r.monthlyCost}
              format={(v) => formatEUR(v, 0)}
              caption={
                <>
                  Soit <strong className="text-foreground">{formatEUR(r.annualCost, 0)} par an</strong> et{" "}
                  {formatEUR(r.totalCost, 0)} au total sur {formatNumber(s.years, s.years % 1 ? 1 : 0)} ans, toutes
                  dépenses comprises.
                </>
              }
            >
              <ResultActions
                slug="cout-voiture"
                getSummary={summary}
                buildShareUrl={sim.buildShareUrl}
                saveEnabled={sim.saveEnabled}
                onToggleSave={sim.toggleSave}
                source={sim.source}
              />
            </ResultHero>

            <StatGrid
              items={[
                { label: "Coût au kilomètre", value: formatEUR(r.costPerKm, 2), emphasis: true },
                { label: "Coût total sur la période", value: formatEUR(r.totalCost, 0) },
                {
                  label: "Décote (perte de valeur)",
                  value: formatEUR(r.depreciation, 0),
                  hint: r.depreciationPct !== null ? `${formatPercent(r.depreciationPct, 0)} du prix d'achat` : undefined,
                },
                { label: "Frais d'utilisation par an", value: formatEUR(r.annualRecurring, 0), hint: `dont ${formatEUR(r.annualFuel, 0)} d'énergie` },
              ]}
            />

            {r.warnings.map((w) => (
              <Callout key={w} tone="warning">
                {w}
              </Callout>
            ))}

            {slices.length > 0 ? (
              <ChartCard title="Répartition des dépenses" description={`Montants par mois, sur ${formatNumber(s.years, s.years % 1 ? 1 : 0)} ans de détention`}>
                <div className="grid items-center gap-5 sm:grid-cols-[200px_minmax(0,1fr)]">
                  <LazyDonutChart data={slices} height={200} />
                  <BreakdownList
                    valueLabel="Par mois"
                    secondaryLabel="Total"
                    items={slices.map((sl) => {
                      const b = shareByKey.get(sl.key as never);
                      return {
                        key: sl.key,
                        label: sl.label,
                        color: sl.color,
                        value: b ? b.monthly : sl.value / (s.years * 12),
                        secondary: sl.value,
                        sharePct: b ? b.sharePct : 0,
                      };
                    })}
                  />
                </div>
              </ChartCard>
            ) : null}

            <ChartCard
              title="Coût cumulé dans le temps"
              description="Décote et intérêts répartis de façon linéaire sur la durée de détention"
            >
              <div className="mb-3">
                <InlineLegend
                  items={[
                    { label: "Décote et intérêts", color: "var(--chart-1)" },
                    { label: "Frais d'utilisation", color: "var(--chart-2)" },
                  ]}
                />
              </div>
              <LazyTimeSeriesChart
                data={[{ year: 0, capital: 0, recurring: 0 }, ...r.projection.map((p) => ({ year: p.year, capital: p.capital, recurring: p.recurring }))]}
                xKey="year"
                xLabel={(x) => `Après ${formatNumber(x, x % 1 ? 1 : 0)} an${x > 1 ? "s" : ""}`}
                series={[
                  { key: "capital", label: "Décote et intérêts", color: "var(--chart-1)", type: "area", stackId: "a" },
                  { key: "recurring", label: "Frais d'utilisation", color: "var(--chart-2)", type: "area", stackId: "a" },
                ]}
              />
              <DataTable
                caption="Coût cumulé par année"
                columns={["Année", "Décote et intérêts", "Frais d'utilisation", "Total"]}
                rows={r.projection.map((p) => [
                  formatNumber(p.year, p.year % 1 ? 1 : 0),
                  formatEUR(p.capital, 0),
                  formatEUR(p.recurring, 0),
                  formatEUR(p.cumulative, 0),
                ])}
              />
            </ChartCard>

            <Insight>
              {top ? (
                <p>
                  Le premier poste de dépense est <strong>{top.label.toLowerCase()}</strong>, avec{" "}
                  {formatPercent(top.sharePct, 0)} du coût total. Le prix d&apos;achat ne compte que pour la valeur
                  perdue entre l&apos;achat et la revente, soit {formatEUR(r.depreciation, 0)}.
                </p>
              ) : null}
              {commute !== null && s.annualKm > 0 ? (
                <p>
                  À {formatEUR(r.costPerKm, 2)} le kilomètre, un trajet de 10 km pour aller au travail (20 km aller-retour,
                  220 jours par an) représente environ <strong>{formatEUR(commute, 0)} par an</strong>.
                </p>
              ) : null}
            </Insight>
            <LiveSummary text={`Coût réel estimé : ${formatEUR(r.monthlyCost, 0)} par mois, ${formatEUR(r.costPerKm, 2)} par kilomètre.`} />
          </>
        )
      }
    />
  );
}
