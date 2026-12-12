"use client";

import { useMemo } from "react";
import { StackedBar } from "@/components/charts/bars";
import { Callout } from "@/components/ui/callout";
import { useSimulatorState } from "@/hooks/use-simulator-state";
import { calculateOvertime, type OvertimeSplitMode } from "@/lib/calculations/overtime";
import { createFieldCodec } from "@/lib/utils/fields";
import { formatEUR, formatNumber, formatPercent } from "@/lib/utils/format";
import type { FieldDef, Preset } from "@/types/simulator";
import { FieldList } from "./param-field";
import { ChartCard, Insight, LiveSummary, PanelHeading, ResultHero, SimulatorShell, StatGrid } from "./shell";
import { ParamsActions, ResultActions } from "./toolbar";

type State = {
  grossMonthly: number;
  weeklyHours: number;
  splitMode: OvertimeSplitMode;
  extraHours: number;
  hoursTier1: number;
  hoursTier2: number;
  tier1RatePct: number;
  tier2RatePct: number;
  netCoefficient: number;
  employeeReductionPct: number;
  monthsPerYear: number;
};

const FIELDS: FieldDef<keyof State>[] = [
  {
    kind: "number",
    key: "grossMonthly",
    label: "Salaire brut mensuel de référence",
    unit: "eurPerMonth",
    min: 0,
    max: 30000,
    step: 10,
    decimals: 2,
    slider: { min: 1400, max: 8000, step: 50 },
    help: "Salaire de base prévu au contrat, hors primes. Si votre contrat est à 39 h, ce salaire rémunère déjà les heures de la 36e à la 39e.",
  },
  {
    kind: "number",
    key: "weeklyHours",
    label: "Durée hebdomadaire contractuelle",
    unit: "hours",
    min: 1,
    max: 48,
    step: 0.5,
    decimals: 1,
    slider: { min: 35, max: 44 },
    help: "35 h pour la durée légale. Au-delà, les heures comprises dans votre contrat sont des heures supplémentaires déjà payées chaque mois : elles ne sont pas recomptées.",
  },
  {
    kind: "select",
    key: "splitMode",
    label: "Heures supplémentaires ajoutées ce mois-ci",
    options: [
      { value: "auto", label: "Répartition automatique" },
      { value: "manual", label: "Je les répartis" },
    ],
    help: "Automatique : les heures sont réparties uniformément sur les semaines du mois ; les 8 premières heures au-delà de 35 h chaque semaine prennent le premier taux, les suivantes le second.",
  },
  {
    kind: "number",
    key: "extraHours",
    label: "Nombre d'heures supplémentaires",
    unit: "hours",
    min: 0,
    max: 250,
    step: 0.5,
    decimals: 2,
    slider: { max: 60 },
    help: "Heures effectuées au-delà de votre durée contractuelle, sur le mois.",
  },
  {
    kind: "number",
    key: "hoursTier1",
    label: "Heures majorées au premier taux",
    unit: "hours",
    min: 0,
    max: 250,
    step: 0.5,
    decimals: 2,
    slider: { max: 40 },
    help: "À défaut d'accord, ce sont les heures de la 36e à la 43e heure de chaque semaine (25 %).",
  },
  {
    kind: "number",
    key: "hoursTier2",
    label: "Heures majorées au second taux",
    unit: "hours",
    min: 0,
    max: 250,
    step: 0.5,
    decimals: 2,
    slider: { max: 40 },
    help: "À défaut d'accord, ce sont les heures à partir de la 44e heure de chaque semaine (50 %).",
  },
  {
    kind: "number",
    key: "netCoefficient",
    label: "Coefficient de conversion brut vers net",
    unit: "coef",
    min: 0.5,
    max: 1,
    step: 0.01,
    decimals: 3,
    slider: { min: 0.65, max: 0.9, step: 0.005 },
    help: "Part du brut conservée après cotisations salariales. Dans le secteur privé, elle se situe le plus souvent entre 0,75 et 0,80. Pour la vôtre : salaire net avant impôt ÷ salaire brut, sur votre bulletin.",
  },
  {
    kind: "number",
    key: "tier1RatePct",
    label: "Premier taux de majoration",
    unit: "percent",
    min: 0,
    max: 200,
    step: 1,
    decimals: 1,
    advanced: true,
    help: "25 % à défaut d'accord. Un accord d'entreprise ou de branche peut fixer un autre taux, sans descendre en dessous de 10 %.",
  },
  {
    kind: "number",
    key: "tier2RatePct",
    label: "Second taux de majoration",
    unit: "percent",
    min: 0,
    max: 200,
    step: 1,
    decimals: 1,
    advanced: true,
    help: "50 % à défaut d'accord.",
  },
  {
    kind: "number",
    key: "employeeReductionPct",
    label: "Réduction de cotisations salariales sur les heures sup",
    unit: "percent",
    min: 0,
    max: 20,
    step: 0.01,
    decimals: 2,
    advanced: true,
    help: "Les heures supplémentaires bénéficient d'une réduction des cotisations salariales d'assurance vieillesse, dans la limite de 11,31 %. Indiquez 0 pour ne pas en tenir compte.",
  },
  {
    kind: "number",
    key: "monthsPerYear",
    label: "Mois concernés dans l'année",
    unit: "months",
    min: 1,
    max: 12,
    step: 1,
    decimals: 0,
    advanced: true,
    help: "Pour estimer le gain annuel si vous effectuez ces heures de façon récurrente.",
  },
];

const DEFAULTS: State = {
  grossMonthly: 2200,
  weeklyHours: 35,
  splitMode: "auto",
  extraHours: 12,
  hoursTier1: 8,
  hoursTier2: 0,
  tier1RatePct: 25,
  tier2RatePct: 50,
  netCoefficient: 0.78,
  employeeReductionPct: 11.31,
  monthsPerYear: 11,
};

const PRESETS: Preset<State>[] = [
  { id: "35h", label: "Contrat 35 h, 12 heures sup dans le mois", values: { ...DEFAULTS } },
  {
    id: "39h",
    label: "Contrat 39 h, 8 heures sup en plus",
    values: { ...DEFAULTS, grossMonthly: 2450, weeklyHours: 39, extraHours: 8 },
  },
  {
    id: "rush",
    label: "Mois chargé : 50 heures sup",
    values: { ...DEFAULTS, grossMonthly: 2600, extraHours: 50, monthsPerYear: 3 },
  },
];

const CODEC = createFieldCodec<State>(FIELDS, DEFAULTS);

export default function OvertimeSimulator() {
  const sim = useSimulatorState<State>({ slug: "heures-supplementaires", category: "travail", defaults: DEFAULTS, codec: CODEC });
  const s = sim.state;
  const r = useMemo(() => calculateOvertime(s), [s]);
  const hidden: (keyof State)[] = s.splitMode === "auto" ? ["hoursTier1", "hoursTier2"] : ["extraHours"];
  const perHourTier1 = r.hourlyRate * (1 + s.tier1RatePct / 100) * r.overtimeNetCoefficient;

  const summary = () =>
    [
      "Mes heures supplémentaires",
      `Taux horaire brut : ${formatEUR(r.hourlyRate, 2)}`,
      `Heures au 1er taux : ${formatNumber(r.hoursTier1, 2)} h, au 2nd taux : ${formatNumber(r.hoursTier2, 2)} h`,
      `Montant brut : ${formatEUR(r.overtimeGross, 2)}`,
      `Montant net estimé : ${formatEUR(r.overtimeNet, 2)}`,
      `Salaire mensuel total : ${formatEUR(r.totalGross, 2)} brut, ${formatEUR(r.totalNet, 2)} net estimé`,
      `Gain net annuel (${s.monthsPerYear} mois) : ${formatEUR(r.annualGainNet, 0)}`,
    ].join("\n");

  return (
    <SimulatorShell
      mobileSummary={{ label: "Gain net ce mois-ci", value: formatEUR(r.overtimeNet, 0) }}
      params={
        <>
          <PanelHeading id="params-title" actions={<ParamsActions presets={PRESETS} onPreset={sim.applyPreset} onReset={sim.reset} />}>
            Votre situation
          </PanelHeading>
          <FieldList fields={FIELDS} values={s} hidden={hidden} onChange={(k, v) => sim.setField(k, v as never)} />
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
              label="Gain net estimé des heures supplémentaires"
              value={r.overtimeNet}
              format={(v) => formatEUR(v, 2)}
              caption={
                <>
                  Pour {formatNumber(r.totalExtraHours, 1)} heures ajoutées, soit{" "}
                  <strong className="text-foreground">{formatEUR(r.overtimeGross, 2)} brut</strong>. Montant net avant
                  prélèvement à la source.
                </>
              }
            >
              <ResultActions
                slug="heures-supplementaires"
                getSummary={summary}
                buildShareUrl={sim.buildShareUrl}
                saveEnabled={sim.saveEnabled}
                onToggleSave={sim.toggleSave}
                source={sim.source}
              />
            </ResultHero>

            <StatGrid
              items={[
                { label: "Taux horaire brut", value: formatEUR(r.hourlyRate, 2), emphasis: true },
                { label: "Salaire total du mois (net estimé)", value: formatEUR(r.totalNet, 0), hint: `${formatEUR(r.totalGross, 0)} brut` },
                {
                  label: `Heures à ${formatPercent(s.tier1RatePct, 0)}`,
                  value: `${formatNumber(r.hoursTier1, 1)} h`,
                  hint: formatEUR(r.hourlyRate * (1 + s.tier1RatePct / 100), 2) + " brut l'heure",
                },
                {
                  label: `Heures à ${formatPercent(s.tier2RatePct, 0)}`,
                  value: `${formatNumber(r.hoursTier2, 1)} h`,
                  hint: formatEUR(r.hourlyRate * (1 + s.tier2RatePct / 100), 2) + " brut l'heure",
                },
                {
                  label: `Gain net sur ${s.monthsPerYear} mois`,
                  value: formatEUR(r.annualGainNet, 0),
                  hint: "si ces heures se répètent",
                },
                {
                  label: "Heures sup déjà incluses au contrat",
                  value: `${formatNumber(r.structuralHoursMonthly, 1)} h/mois`,
                  hint: r.structuralHoursMonthly > 0 ? "rémunérées dans votre salaire de base" : "contrat à 35 h ou moins",
                },
              ]}
            />

            {r.warnings.map((w) => (
              <Callout key={w} tone="warning">
                {w}
              </Callout>
            ))}

            <ChartCard title="Composition de votre salaire net du mois" description="Estimation avant impôt sur le revenu">
              <StackedBar
                label="Salaire net de base et heures supplémentaires"
                items={[
                  { key: "base", label: "Salaire net de base", value: r.baseNet, color: "var(--chart-1)" },
                  { key: "hs", label: "Heures supplémentaires nettes", value: r.overtimeNet, color: "var(--chart-2)" },
                ]}
              />
            </ChartCard>

            <Insight>
              <p>
                Chaque heure majorée à {formatPercent(s.tier1RatePct, 0)} vous rapporte environ{" "}
                <strong>{formatEUR(perHourTier1, 2)} net</strong>, contre {formatEUR(r.hourlyRate * s.netCoefficient, 2)}{" "}
                pour une heure normale : la majoration et la réduction de cotisations jouent toutes les deux.
              </p>
              <p>
                Les heures supplémentaires sont en outre exonérées d&apos;impôt sur le revenu dans la limite de 7 500 €
                nets par an : sur votre bulletin, le montant réellement versé après prélèvement à la source sera donc
                proche du montant estimé ici.
              </p>
            </Insight>
            <LiveSummary text={`Gain net estimé : ${formatEUR(r.overtimeNet, 2)} pour ${formatNumber(r.totalExtraHours, 1)} heures.`} />
          </>
        )
      }
    />
  );
}
