"use client";

import { useMemo, useSyncExternalStore } from "react";
import { DataTable } from "@/components/charts/data-table";
import { LazyTimeSeriesChart } from "@/components/charts/lazy";
import { InlineLegend } from "@/components/charts/legend";
import { Callout } from "@/components/ui/callout";
import { useSimulatorState } from "@/hooks/use-simulator-state";
import { calculateSavingsGoal, type SavingsMode } from "@/lib/calculations/savings-goal";
import { createFieldCodec } from "@/lib/utils/fields";
import { addMonths, formatDuration, formatEUR, formatMonthYear, formatNumber } from "@/lib/utils/format";
import type { FieldDef, Preset } from "@/types/simulator";
import { FieldList } from "./param-field";
import { ChartCard, Insight, LiveSummary, PanelHeading, ResultHero, SimulatorShell, StatGrid } from "./shell";
import { ParamsActions, ResultActions } from "./toolbar";

type State = {
  mode: SavingsMode;
  goal: number;
  currentSavings: number;
  monthlyContribution: number;
  annualReturnPct: number;
  horizonYears: number;
};

const FIELDS: FieldDef<keyof State>[] = [
  {
    kind: "select",
    key: "mode",
    label: "Que voulez-vous calculer ?",
    options: [
      { value: "monthly", label: "Combien épargner par mois" },
      { value: "duration", label: "En combien de temps" },
    ],
  },
  { kind: "number", key: "goal", label: "Objectif financier", unit: "eur", min: 0, max: 10000000, step: 100, decimals: 0, slider: { max: 100000, step: 500 } },
  { kind: "number", key: "currentSavings", label: "Épargne déjà disponible", unit: "eur", min: 0, max: 10000000, step: 100, decimals: 0, slider: { max: 50000, step: 100 } },
  {
    kind: "number",
    key: "monthlyContribution",
    label: "Versement mensuel",
    unit: "eurPerMonth",
    min: 0,
    max: 100000,
    step: 10,
    decimals: 0,
    slider: { max: 2000, step: 10 },
  },
  {
    kind: "number",
    key: "horizonYears",
    label: "Horizon",
    unit: "years",
    min: 0.5,
    max: 50,
    step: 0.5,
    decimals: 1,
    slider: { min: 0.5, max: 20, step: 0.5 },
    help: "Dans combien de temps souhaitez-vous disposer de cette somme ?",
  },
  {
    kind: "number",
    key: "annualReturnPct",
    label: "Rendement annuel estimé",
    unit: "percent",
    min: -20,
    max: 20,
    step: 0.1,
    decimals: 2,
    slider: { min: 0, max: 8, step: 0.1 },
    help: "Rendement net de frais et d'impôts. Pour un livret réglementé, reprenez son taux en vigueur. Indiquez 0 pour une épargne non rémunérée. Aucun rendement n'est garanti sur la durée.",
  },
];

const DEFAULTS: State = { mode: "monthly", goal: 20000, currentSavings: 2000, monthlyContribution: 300, annualReturnPct: 2, horizonYears: 4 };

const PRESETS: Preset<State>[] = [
  { id: "apport", label: "Apport immobilier de 20 000 € en 4 ans", values: { ...DEFAULTS } },
  { id: "precaution", label: "Épargne de précaution : 6 000 €", values: { mode: "duration", goal: 6000, currentSavings: 500, monthlyContribution: 200, annualReturnPct: 2, horizonYears: 2 } },
  { id: "voyage", label: "Voyage de 3 500 € dans 18 mois", values: { mode: "monthly", goal: 3500, currentSavings: 400, monthlyContribution: 150, annualReturnPct: 0, horizonYears: 1.5 } },
];

const CODEC = createFieldCodec<State>(FIELDS, DEFAULTS);

const subscribeNoop = () => () => {};
/** Mois courant, lu uniquement côté client pour éviter un écart d'hydratation. */
function useNowMonth(): Date | null {
  const key = useSyncExternalStore(
    subscribeNoop,
    () => {
      const d = new Date();
      return `${d.getFullYear()}-${d.getMonth()}`;
    },
    () => null,
  );
  if (!key) return null;
  const [y, m] = key.split("-").map(Number);
  return new Date(y ?? 2026, m ?? 0, 1);
}

export default function SavingsGoalSimulator() {
  const sim = useSimulatorState<State>({ slug: "objectif-epargne", category: "finances", defaults: DEFAULTS, codec: CODEC });
  const s = sim.state;
  const r = useMemo(() => calculateSavingsGoal(s), [s]);
  const now = useNowMonth();
  const hidden: (keyof State)[] = s.mode === "monthly" ? ["monthlyContribution"] : ["horizonYears"];
  const targetDate = r.months !== null && now ? formatMonthYear(addMonths(now, r.months)) : null;
  const ok = r.status !== "impossible";

  const heroValue = s.mode === "monthly" ? (ok ? r.monthlyContribution : null) : r.months;
  const heroFormat = s.mode === "monthly" ? (v: number) => formatEUR(v, v >= 1000 ? 0 : 2) : (v: number) => formatDuration(v);

  const summary = () =>
    [
      "Mon objectif d'épargne",
      `Objectif : ${formatEUR(s.goal, 0)} (épargne actuelle : ${formatEUR(s.currentSavings, 0)})`,
      r.status === "impossible"
        ? `Résultat : ${r.message ?? "objectif non atteignable avec ces paramètres"}`
        : `Versement mensuel : ${formatEUR(r.monthlyContribution, 2)} pendant ${formatDuration(r.months)}`,
      targetDate ? `Date estimée : ${targetDate}` : "",
      `Total des versements : ${formatEUR(r.totalContributions, 0)}`,
      `Intérêts générés : ${formatEUR(r.interest, 0)}`,
    ]
      .filter(Boolean)
      .join("\n");

  return (
    <SimulatorShell
      mobileSummary={
        heroValue !== null
          ? { label: s.mode === "monthly" ? "À épargner par mois" : "Temps nécessaire", value: heroFormat(heroValue) }
          : undefined
      }
      params={
        <>
          <PanelHeading id="params-title" actions={<ParamsActions presets={PRESETS} onPreset={sim.applyPreset} onReset={sim.reset} />}>
            Votre projet
          </PanelHeading>
          <FieldList fields={FIELDS} values={s} hidden={hidden} onChange={(k, v) => sim.setField(k, v as never)} />
        </>
      }
      results={
        <>
          <ResultHero
            label={s.mode === "monthly" ? "Épargne mensuelle nécessaire" : "Temps nécessaire pour atteindre l'objectif"}
            value={heroValue}
            format={heroFormat}
            caption={
              r.status === "ok" ? (
                s.mode === "monthly" ? (
                  <>
                    Pendant {formatDuration(r.months)}, pour disposer de{" "}
                    <strong className="text-foreground">{formatEUR(s.goal, 0)}</strong>
                    {targetDate ? <> vers {targetDate}</> : null}.
                  </>
                ) : (
                  <>
                    En versant {formatEUR(s.monthlyContribution, 0)} par mois, vous atteindrez{" "}
                    <strong className="text-foreground">{formatEUR(s.goal, 0)}</strong>
                    {targetDate ? <> vers {targetDate}</> : null}.
                  </>
                )
              ) : undefined
            }
          >
            <ResultActions
              slug="objectif-epargne"
              getSummary={summary}
              buildShareUrl={sim.buildShareUrl}
              saveEnabled={sim.saveEnabled}
              onToggleSave={sim.toggleSave}
              source={sim.source}
            />
          </ResultHero>

          {r.status === "impossible" ? (
            <Callout tone="warning" role="alert">
              <strong>Objectif impossible à atteindre avec ces paramètres.</strong> {r.message}
            </Callout>
          ) : null}
          {r.status === "already-reached" ? <Callout tone="info">{r.message}</Callout> : null}

          {ok ? (
            <StatGrid
              items={[
                { label: "Date estimée", value: targetDate ?? "—", emphasis: true },
                { label: "Total de vos versements", value: formatEUR(r.totalContributions, 0), hint: `+ ${formatEUR(r.initialSavings, 0)} déjà épargnés` },
                { label: "Intérêts générés", value: formatEUR(r.interest, 0) },
                { label: "Capital final estimé", value: formatEUR(r.finalBalance, 0) },
              ]}
            />
          ) : null}

          {ok && r.progress.length > 1 ? (
            <ChartCard title="Progression de votre épargne" description="Capital estimé et sommes versées au fil du temps">
              <div className="mb-3">
                <InlineLegend
                  items={[
                    { label: "Sommes versées", color: "var(--chart-1)" },
                    { label: "Capital avec intérêts", color: "var(--chart-2)" },
                    { label: "Objectif", color: "var(--chart-axis)", dashed: true },
                  ]}
                />
              </div>
              <LazyTimeSeriesChart
                data={r.progress.map((p) => ({ year: p.month / 12, contributions: p.contributions, balance: p.balance, goal: s.goal }))}
                xKey="year"
                xLabel={(x) => formatDuration(x * 12)}
                xTick={(x) => `${formatNumber(x, x % 1 ? 1 : 0)} an${x > 1 ? "s" : ""}`}
                series={[
                  { key: "contributions", label: "Sommes versées", color: "var(--chart-1)", type: "area" },
                  { key: "balance", label: "Capital avec intérêts", color: "var(--chart-2)", type: "line" },
                  { key: "goal", label: "Objectif", color: "var(--chart-axis)", type: "line", dashed: true },
                ]}
              />
              <DataTable
                caption="Progression de l'épargne"
                columns={["Échéance", "Sommes versées", "Capital estimé"]}
                rows={r.progress.map((p) => [formatDuration(p.month), formatEUR(p.contributions, 0), formatEUR(p.balance, 0)])}
              />
            </ChartCard>
          ) : null}

          {r.status === "ok" ? (
            <Insight>
              <p>
                Sur le capital final, <strong>{formatEUR(r.interest, 0)}</strong> proviendraient des intérêts et{" "}
                {formatEUR(r.totalContributions + r.initialSavings, 0)} de votre effort d&apos;épargne.
                {s.annualReturnPct > 0 && r.months !== null && r.months < 60
                  ? " Sur un horizon court, la régularité des versements compte bien plus que le rendement."
                  : ""}
              </p>
              <p>
                Pour rendre l&apos;effort automatique, programmez un virement vers votre épargne le jour où votre salaire
                arrive.
              </p>
            </Insight>
          ) : null}
          <LiveSummary
            text={
              r.status === "impossible"
                ? "Objectif impossible à atteindre avec ces paramètres."
                : s.mode === "monthly"
                  ? `Épargne nécessaire : ${formatEUR(r.monthlyContribution, 2)} par mois.`
                  : `Temps nécessaire : ${formatDuration(r.months)}.`
            }
          />
        </>
      }
    />
  );
}
