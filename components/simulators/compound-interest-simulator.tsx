"use client";

import { useMemo } from "react";
import { DataTable } from "@/components/charts/data-table";
import { LazyTimeSeriesChart } from "@/components/charts/lazy";
import { InlineLegend } from "@/components/charts/legend";
import { useSimulatorState } from "@/hooks/use-simulator-state";
import { calculateCompound, type CompoundInput } from "@/lib/calculations/compound";
import { createFieldCodec } from "@/lib/utils/fields";
import { formatEUR, formatNumber, formatPercent } from "@/lib/utils/format";
import type { FieldDef, Preset } from "@/types/simulator";
import { FieldList } from "./param-field";
import { ChartCard, Insight, LiveSummary, PanelHeading, ResultHero, SimulatorShell, StatGrid } from "./shell";
import { ParamsActions, ResultActions } from "./toolbar";

type State = CompoundInput & Record<string, number>;

const FIELDS: FieldDef<keyof CompoundInput & string>[] = [
  { kind: "number", key: "initialCapital", label: "Capital initial", unit: "eur", min: 0, max: 10000000, step: 100, decimals: 0, slider: { max: 100000, step: 500 } },
  { kind: "number", key: "monthlyContribution", label: "Versement mensuel", unit: "eurPerMonth", min: 0, max: 100000, step: 10, decimals: 0, slider: { max: 2000, step: 10 } },
  {
    kind: "number",
    key: "annualReturnPct",
    label: "Rendement annuel estimé",
    unit: "percent",
    min: -20,
    max: 30,
    step: 0.1,
    decimals: 2,
    slider: { min: 0, max: 10, step: 0.1 },
    help: "Rendement moyen net de frais. Les marchés financiers fluctuent : un rendement passé ne préjuge pas des rendements futurs et n'est jamais garanti.",
  },
  { kind: "number", key: "years", label: "Durée de placement", unit: "years", min: 1, max: 60, step: 1, decimals: 0, slider: { min: 1, max: 40 } },
  {
    kind: "number",
    key: "inflationPct",
    label: "Inflation annuelle estimée",
    unit: "percent",
    min: -5,
    max: 20,
    step: 0.1,
    decimals: 1,
    slider: { min: 0, max: 6, step: 0.1 },
    help: "Sert à exprimer le capital final en euros d'aujourd'hui, c'est-à-dire en pouvoir d'achat actuel.",
  },
];

const DEFAULTS: State = { initialCapital: 5000, monthlyContribution: 200, annualReturnPct: 4, years: 20, inflationPct: 2 };

const PRESETS: Preset<State>[] = [
  { id: "regulier", label: "200 € par mois pendant 20 ans", values: { ...DEFAULTS } },
  { id: "retraite", label: "Préparer sa retraite sur 30 ans", values: { initialCapital: 10000, monthlyContribution: 300, annualReturnPct: 5, years: 30, inflationPct: 2 } },
  { id: "prudent", label: "Placement prudent, sans versement", values: { initialCapital: 20000, monthlyContribution: 0, annualReturnPct: 2.5, years: 10, inflationPct: 2 } },
];

const CODEC = createFieldCodec<State>(FIELDS, DEFAULTS);

export default function CompoundInterestSimulator() {
  const sim = useSimulatorState<State>({ slug: "interets-composes", category: "finances", defaults: DEFAULTS, codec: CODEC });
  const s = sim.state;
  const r = useMemo(() => calculateCompound(s), [s]);
  const positive = r.totalInterest >= 0;
  const doubling = s.annualReturnPct > 0 ? Math.log(2) / Math.log(1 + s.annualReturnPct / 100) : null;

  const summary = () =>
    [
      "Simulation d'intérêts composés",
      `Capital initial : ${formatEUR(s.initialCapital, 0)}, versement mensuel : ${formatEUR(s.monthlyContribution, 0)}`,
      `Rendement annuel estimé : ${formatPercent(s.annualReturnPct, 2)} pendant ${s.years} ans`,
      `Capital final : ${formatEUR(r.finalCapital, 0)}`,
      `Total des versements : ${formatEUR(r.totalContributions, 0)}`,
      `Intérêts cumulés : ${formatEUR(r.totalInterest, 0)}`,
      `Capital en euros d'aujourd'hui (inflation ${formatPercent(s.inflationPct, 1)}) : ${formatEUR(r.realFinalCapital, 0)}`,
    ].join("\n");

  return (
    <SimulatorShell
      mobileSummary={{ label: "Capital final", value: formatEUR(r.finalCapital, 0) }}
      params={
        <>
          <PanelHeading id="params-title" actions={<ParamsActions presets={PRESETS} onPreset={sim.applyPreset} onReset={sim.reset} />}>
            Votre placement
          </PanelHeading>
          <FieldList fields={FIELDS} values={s} onChange={(k, v) => sim.setField(k, v as number)} />
        </>
      }
      results={
        <>
          <ResultHero
            label={`Capital estimé après ${s.years} an${s.years > 1 ? "s" : ""}`}
            value={r.finalCapital}
            format={(v) => formatEUR(v, 0)}
            caption={
              <>
                Dont <strong className="text-foreground">{formatEUR(r.totalContributions, 0)} versés</strong> et{" "}
                {formatEUR(r.totalInterest, 0)} {positive ? "d'intérêts générés" : "de pertes"}. Estimation, sans garantie de
                rendement.
              </>
            }
          >
            <ResultActions
              slug="interets-composes"
              getSummary={summary}
              buildShareUrl={sim.buildShareUrl}
              saveEnabled={sim.saveEnabled}
              onToggleSave={sim.toggleSave}
              source={sim.source}
            />
          </ResultHero>

          <StatGrid
            items={[
              { label: "Total des versements", value: formatEUR(r.totalContributions, 0) },
              { label: "Intérêts cumulés", value: formatEUR(r.totalInterest, 0), emphasis: true },
              { label: "En euros d'aujourd'hui", value: formatEUR(r.realFinalCapital, 0), hint: `après ${formatPercent(s.inflationPct, 1)} d'inflation par an` },
              { label: "Part des intérêts dans le capital", value: formatPercent(r.interestSharePct, 0) },
            ]}
          />

          <ChartCard title="Évolution annuelle du capital" description="Versements cumulés et intérêts générés">
            <div className="mb-3">
              <InlineLegend
                items={[
                  { label: "Versements cumulés", color: "var(--chart-1)" },
                  { label: positive ? "Intérêts" : "Capital", color: "var(--chart-2)" },
                  { label: "En euros d'aujourd'hui", color: "var(--chart-3)", dashed: true },
                ]}
              />
            </div>
            <LazyTimeSeriesChart
              data={r.years.map((y) => ({ year: y.year, contributions: y.contributions, interest: y.interest, balance: y.balance, real: y.realBalance }))}
              xKey="year"
              series={
                positive
                  ? [
                      { key: "contributions", label: "Versements cumulés", color: "var(--chart-1)", type: "area", stackId: "a" },
                      { key: "interest", label: "Intérêts", color: "var(--chart-2)", type: "area", stackId: "a" },
                      { key: "real", label: "En euros d'aujourd'hui", color: "var(--chart-3)", type: "line", dashed: true },
                    ]
                  : [
                      { key: "contributions", label: "Versements cumulés", color: "var(--chart-1)", type: "area" },
                      { key: "balance", label: "Capital", color: "var(--chart-2)", type: "line" },
                      { key: "real", label: "En euros d'aujourd'hui", color: "var(--chart-3)", type: "line", dashed: true },
                    ]
              }
            />
            <DataTable
              caption="Évolution annuelle du capital"
              columns={["Année", "Versements cumulés", "Intérêts cumulés", "Capital", "En euros d'aujourd'hui"]}
              rows={r.years.map((y) => [y.year, formatEUR(y.contributions, 0), formatEUR(y.interest, 0), formatEUR(y.balance, 0), formatEUR(y.realBalance, 0)])}
            />
          </ChartCard>

          <Insight>
            {doubling !== null ? (
              <p>
                À {formatPercent(s.annualReturnPct, 1)} par an, un capital double environ tous les{" "}
                <strong>{formatNumber(doubling, 1)} ans</strong>, sans aucun versement supplémentaire. C&apos;est l&apos;effet
                des intérêts qui produisent eux-mêmes des intérêts.
              </p>
            ) : (
              <p>Avec un rendement nul ou négatif, le capital ne progresse que grâce à vos versements.</p>
            )}
            <p>
              L&apos;inflation réduit le pouvoir d&apos;achat : {formatEUR(r.finalCapital, 0)} dans {s.years} ans
              équivaudront à environ {formatEUR(r.realFinalCapital, 0)} d&apos;aujourd&apos;hui.
            </p>
          </Insight>
          <LiveSummary text={`Capital estimé : ${formatEUR(r.finalCapital, 0)}, dont ${formatEUR(r.totalInterest, 0)} d'intérêts.`} />
        </>
      }
    />
  );
}
