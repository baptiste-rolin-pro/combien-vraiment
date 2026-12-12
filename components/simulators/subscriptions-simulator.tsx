"use client";

import { Plus, Trash2 } from "lucide-react";
import { useMemo } from "react";
import { LazyDonutChart } from "@/components/charts/lazy";
import { foldSlices } from "@/components/charts/palette";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { NumberInput } from "@/components/ui/number-input";
import { Switch } from "@/components/ui/switch";
import { useSimulatorState } from "@/hooks/use-simulator-state";
import {
  calculateSubscriptions,
  monthlyEquivalent,
  SUBSCRIPTION_CATEGORIES,
  type Frequency,
  type Subscription,
  type SubscriptionCategory,
} from "@/lib/calculations/subscriptions";
import { cn } from "@/lib/utils/cn";
import { decodeBase64Url, encodeBase64Url } from "@/lib/utils/encoding";
import type { StateCodec } from "@/lib/utils/fields";
import { formatEUR, formatNumber } from "@/lib/utils/format";
import { clamp } from "@/lib/utils/math";
import type { Preset } from "@/types/simulator";
import { BreakdownList } from "./breakdown-list";
import { ChartCard, Insight, LiveSummary, PanelHeading, ResultHero, SimulatorShell, StatGrid } from "./shell";
import { ParamsActions, ResultActions } from "./toolbar";

interface State {
  items: Subscription[];
}

const MAX_ITEMS = 40;
const MAX_NAME = 40;
const CATEGORY_VALUES = SUBSCRIPTION_CATEGORIES.map((c) => c.value) as readonly string[];

function newId(): string {
  return Math.random().toString(36).slice(2, 10);
}

function sanitizeItem(raw: unknown, index: number): Subscription | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  const amount = typeof o.amount === "number" ? o.amount : Number(o.amount);
  return {
    id: typeof o.id === "string" && o.id ? o.id.slice(0, 16) : `s${index}`,
    name: typeof o.name === "string" ? o.name.slice(0, MAX_NAME) : "",
    category: CATEGORY_VALUES.includes(String(o.category)) ? (o.category as SubscriptionCategory) : "other",
    amount: Number.isFinite(amount) ? clamp(amount, 0, 10000) : 0,
    frequency: o.frequency === "annual" ? "annual" : "monthly",
    active: o.active !== false,
  };
}

/** Codec spécifique : la liste est encodée en JSON compact puis en base64url dans le paramètre « s ». */
const CODEC: StateCodec<State> = {
  sanitize: (raw) => {
    const items = raw && typeof raw === "object" && Array.isArray((raw as State).items) ? (raw as State).items : [];
    return {
      items: items
        .slice(0, MAX_ITEMS)
        .map(sanitizeItem)
        .filter((i): i is Subscription => i !== null),
    };
  },
  toQuery: (state) => ({
    s: encodeBase64Url(
      JSON.stringify(state.items.map((i) => [i.name, i.category, i.amount, i.frequency === "annual" ? 1 : 0, i.active ? 1 : 0])),
    ),
  }),
  fromQuery: (query) => {
    const encoded = query.get("s");
    if (!encoded) return null;
    const json = decodeBase64Url(encoded);
    if (!json) return null;
    try {
      const rows = JSON.parse(json) as unknown;
      if (!Array.isArray(rows)) return null;
      const items = rows.slice(0, MAX_ITEMS).map((row, index) => {
        const r = Array.isArray(row) ? row : [];
        return sanitizeItem(
          { id: `s${index}`, name: r[0], category: r[1], amount: r[2], frequency: r[3] === 1 ? "annual" : "monthly", active: r[4] !== 0 },
          index,
        );
      });
      return { items: items.filter((i): i is Subscription => i !== null) };
    } catch {
      return null;
    }
  },
};

const DEFAULTS: State = {
  items: [
    { id: "d1", name: "Streaming vidéo", category: "video", amount: 13.49, frequency: "monthly", active: true },
    { id: "d2", name: "Musique en ligne", category: "music", amount: 11.99, frequency: "monthly", active: true },
    { id: "d3", name: "Forfait mobile", category: "telecom", amount: 15.99, frequency: "monthly", active: true },
    { id: "d4", name: "Box internet", category: "telecom", amount: 32.99, frequency: "monthly", active: true },
    { id: "d5", name: "Salle de sport", category: "sport", amount: 29.9, frequency: "monthly", active: true },
    { id: "d6", name: "Stockage cloud", category: "software", amount: 29.99, frequency: "annual", active: true },
    { id: "d7", name: "Second service vidéo", category: "video", amount: 8.99, frequency: "monthly", active: true },
  ],
};

const PRESETS: Preset<State>[] = [
  { id: "foyer", label: "Foyer type, 7 abonnements", values: DEFAULTS },
  {
    id: "etudiant",
    label: "Étudiant",
    values: {
      items: [
        { id: "e1", name: "Forfait mobile", category: "telecom", amount: 9.99, frequency: "monthly", active: true },
        { id: "e2", name: "Musique en ligne", category: "music", amount: 5.99, frequency: "monthly", active: true },
        { id: "e3", name: "Streaming vidéo", category: "video", amount: 7.99, frequency: "monthly", active: true },
        { id: "e4", name: "Jeu en ligne", category: "gaming", amount: 8.99, frequency: "monthly", active: true },
      ],
    },
  },
  {
    id: "complet",
    label: "Profil multi-abonné, 12 services",
    values: {
      items: [
        ...DEFAULTS.items,
        { id: "c1", name: "Presse en ligne", category: "news", amount: 9.99, frequency: "monthly", active: true },
        { id: "c2", name: "Livraison illimitée", category: "shopping", amount: 69.9, frequency: "annual", active: true },
        { id: "c3", name: "Console, abonnement en ligne", category: "gaming", amount: 59.99, frequency: "annual", active: true },
        { id: "c4", name: "Logiciel de retouche", category: "software", amount: 12.99, frequency: "monthly", active: true },
        { id: "c5", name: "Application de méditation", category: "sport", amount: 69.99, frequency: "annual", active: true },
      ],
    },
  },
];

const QUICK_ADD: { name: string; category: SubscriptionCategory }[] = [
  { name: "Streaming vidéo", category: "video" },
  { name: "Musique en ligne", category: "music" },
  { name: "Salle de sport", category: "sport" },
  { name: "Stockage cloud", category: "software" },
  { name: "Presse en ligne", category: "news" },
  { name: "Jeux vidéo", category: "gaming" },
];

const categoryLabel = (c: SubscriptionCategory) => SUBSCRIPTION_CATEGORIES.find((x) => x.value === c)?.label ?? "Autre";

export default function SubscriptionsSimulator() {
  const sim = useSimulatorState<State>({ slug: "cout-abonnements", category: "vie-quotidienne", defaults: DEFAULTS, codec: CODEC });
  const items = sim.state.items;
  const r = useMemo(() => calculateSubscriptions(items), [items]);

  const updateItem = (id: string, patch: Partial<Subscription>) =>
    sim.setState((prev) => ({ items: prev.items.map((i) => (i.id === id ? { ...i, ...patch } : i)) }));
  const removeItem = (id: string) => sim.setState((prev) => ({ items: prev.items.filter((i) => i.id !== id) }));
  const addItem = (name = "", category: SubscriptionCategory = "other") =>
    sim.setState((prev) =>
      prev.items.length >= MAX_ITEMS
        ? prev
        : { items: [...prev.items, { id: newId(), name, category, amount: 0, frequency: "monthly", active: true }] },
    );

  const slices = foldSlices(r.byCategory.map((c) => ({ key: c.category, label: c.label, value: c.monthly })));

  const summary = () =>
    [
      "Le coût de mes abonnements",
      `Total mensuel : ${formatEUR(r.monthlyTotal, 2)}`,
      `Total annuel : ${formatEUR(r.annualTotal, 0)}`,
      `Sur 5 ans : ${formatEUR(r.fiveYearTotal, 0)} ; sur 10 ans : ${formatEUR(r.tenYearTotal, 0)}`,
      ...items.filter((i) => i.active).map((i) => `- ${i.name || "Sans nom"} : ${formatEUR(monthlyEquivalent(i.amount, i.frequency), 2)} par mois`),
      r.savingsMonthly > 0 ? `Économie possible en supprimant les abonnements désactivés : ${formatEUR(r.savingsAnnual, 0)} par an` : "",
    ]
      .filter(Boolean)
      .join("\n");

  return (
    <SimulatorShell
      mobileSummary={{ label: "Vos abonnements par an", value: formatEUR(r.annualTotal, 0) }}
      params={
        <>
          <PanelHeading id="params-title" actions={<ParamsActions presets={PRESETS} onPreset={sim.applyPreset} onReset={sim.reset} />}>
            Vos abonnements
          </PanelHeading>
          <p className="-mt-2 mb-4 text-xs leading-relaxed text-muted-foreground">
            Désactivez un abonnement pour voir ce que vous économiseriez en le résiliant.
          </p>
          <ul className="space-y-3">
            {items.map((item, index) => (
              <li
                key={item.id}
                className={cn("rounded-lg border border-border p-3 transition-opacity", !item.active && "bg-muted/50")}
              >
                <div className="flex items-center gap-2">
                  <label className="sr-only" htmlFor={`name-${item.id}`}>
                    Nom de l&apos;abonnement {index + 1}
                  </label>
                  <input
                    id={`name-${item.id}`}
                    value={item.name}
                    maxLength={MAX_NAME}
                    placeholder="Nom de l'abonnement"
                    onChange={(e) => updateItem(item.id, { name: e.target.value })}
                    className={cn(
                      "h-9 min-w-0 flex-1 rounded-md bg-transparent px-1 text-[15px] font-medium text-foreground outline-none placeholder:text-muted-foreground focus-visible:bg-muted",
                      !item.active && "text-muted-foreground line-through",
                    )}
                  />
                  <Switch
                    checked={item.active}
                    onCheckedChange={(c) => updateItem(item.id, { active: c })}
                    label={`Inclure ${item.name || "cet abonnement"} dans le total`}
                  />
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => removeItem(item.id)}
                    aria-label={`Supprimer ${item.name || "cet abonnement"}`}
                  >
                    <Trash2 aria-hidden="true" />
                  </Button>
                </div>
                <div className="mt-2 grid grid-cols-[minmax(0,1fr)_auto] gap-2">
                  <NumberInput
                    value={item.amount}
                    min={0}
                    max={10000}
                    decimals={2}
                    suffix="€"
                    ariaLabel={`Montant de ${item.name || "l'abonnement"}`}
                    onChange={(v) => updateItem(item.id, { amount: v })}
                  />
                  <div className="flex rounded-md bg-muted p-0.5" role="radiogroup" aria-label={`Fréquence de paiement de ${item.name || "l'abonnement"}`}>
                    {(["monthly", "annual"] as Frequency[]).map((f) => (
                      <button
                        key={f}
                        type="button"
                        role="radio"
                        aria-checked={item.frequency === f}
                        onClick={() => updateItem(item.id, { frequency: f })}
                        className={cn(
                          "rounded px-2.5 text-xs font-medium transition-colors",
                          item.frequency === f ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
                        )}
                      >
                        {f === "monthly" ? "/ mois" : "/ an"}
                      </button>
                    ))}
                  </div>
                </div>
                <label className="sr-only" htmlFor={`cat-${item.id}`}>
                  Catégorie de {item.name || "l'abonnement"}
                </label>
                <select
                  id={`cat-${item.id}`}
                  value={item.category}
                  onChange={(e) => updateItem(item.id, { category: e.target.value as SubscriptionCategory })}
                  className="mt-2 h-9 w-full rounded-md border border-border bg-card px-2 text-sm text-foreground"
                >
                  {SUBSCRIPTION_CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </li>
            ))}
          </ul>
          {items.length === 0 ? (
            <p className="rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">
              Aucun abonnement pour l&apos;instant. Ajoutez le premier ci-dessous.
            </p>
          ) : null}
          <Button variant="secondary" className="mt-4 w-full" onClick={() => addItem()} disabled={items.length >= MAX_ITEMS}>
            <Plus aria-hidden="true" />
            Ajouter un abonnement
          </Button>
          <div className="mt-4">
            <p className="text-xs text-muted-foreground">Ajout rapide</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {QUICK_ADD.map((q) => (
                <button
                  key={q.name}
                  type="button"
                  onClick={() => addItem(q.name, q.category)}
                  className="rounded-full border border-border px-2.5 py-1 text-xs text-foreground transition-colors hover:bg-muted"
                >
                  + {q.name}
                </button>
              ))}
            </div>
          </div>
        </>
      }
      results={
        <>
          <ResultHero
            label="Coût total par mois"
            value={r.monthlyTotal}
            format={(v) => formatEUR(v, 2)}
            caption={
              <>
                Soit <strong className="text-foreground">{formatEUR(r.annualTotal, 0)} par an</strong> pour{" "}
                {r.activeCount} abonnement{r.activeCount > 1 ? "s" : ""} actif{r.activeCount > 1 ? "s" : ""}.
              </>
            }
          >
            <ResultActions
              slug="cout-abonnements"
              getSummary={summary}
              buildShareUrl={sim.buildShareUrl}
              saveEnabled={sim.saveEnabled}
              onToggleSave={sim.toggleSave}
              source={sim.source}
            />
          </ResultHero>

          <StatGrid
            columns={3}
            items={[
              { label: "Sur 1 an", value: formatEUR(r.annualTotal, 0) },
              { label: "Sur 5 ans", value: formatEUR(r.fiveYearTotal, 0) },
              { label: "Sur 10 ans", value: formatEUR(r.tenYearTotal, 0), emphasis: true },
            ]}
          />

          {r.savingsMonthly > 0 ? (
            <div className="rounded-xl border border-accent/40 bg-accent-soft p-5">
              <p className="text-sm font-medium text-foreground">
                Économies en résiliant {r.inactiveCount} abonnement{r.inactiveCount > 1 ? "s" : ""} désactivé
                {r.inactiveCount > 1 ? "s" : ""}
              </p>
              <dl className="mt-3 grid grid-cols-3 gap-3">
                {[
                  ["Par an", r.savingsAnnual],
                  ["Sur 5 ans", r.savingsFiveYears],
                  ["Sur 10 ans", r.savingsTenYears],
                ].map(([label, value]) => (
                  <div key={label as string}>
                    <dt className="text-xs text-muted-foreground">{label}</dt>
                    <dd className="amount mt-1 text-lg text-accent-text sm:text-xl">{formatEUR(value as number, 0)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : (
            <Callout tone="info">Désactivez un ou plusieurs abonnements dans la liste pour mesurer les économies possibles.</Callout>
          )}

          {slices.length > 0 ? (
            <ChartCard title="Répartition par catégorie" description="Équivalent mensuel des abonnements actifs">
              <div className="grid items-center gap-5 sm:grid-cols-[200px_minmax(0,1fr)]">
                <LazyDonutChart data={slices} height={200} />
                <BreakdownList
                  valueLabel="Par mois"
                  secondaryLabel="Par an"
                  items={slices.map((sl) => ({
                    key: sl.key,
                    label: sl.label,
                    color: sl.color,
                    value: sl.value,
                    secondary: sl.value * 12,
                    sharePct: r.monthlyTotal > 0 ? (sl.value / r.monthlyTotal) * 100 : 0,
                  }))}
                />
              </div>
            </ChartCard>
          ) : null}

          {r.ranking.length > 0 ? (
            <Insight>
              <p>
                Votre abonnement le plus coûteux est <strong>{r.ranking[0]?.name}</strong> :{" "}
                {formatEUR(r.ranking[0]?.annual ?? 0, 0)} par an, soit {formatEUR((r.ranking[0]?.annual ?? 0) * 10, 0)} sur
                dix ans.
              </p>
              <p>
                Vos abonnements représentent l&apos;équivalent de {formatNumber(r.monthlyTotal / 30.4, 2).replace(/,00$/, "")} € par
                jour. Avant de renouveler un engagement annuel, demandez-vous combien de fois vous l&apos;avez utilisé le mois
                dernier.
              </p>
              {r.byCategory[0] ? (
                <p>
                  Catégorie la plus chère : {categoryLabel(r.byCategory[0].category).toLowerCase()} ({formatEUR(r.byCategory[0].monthly * 12, 0)} par an).
                </p>
              ) : null}
            </Insight>
          ) : null}
          <LiveSummary text={`Total de vos abonnements : ${formatEUR(r.monthlyTotal, 2)} par mois, ${formatEUR(r.annualTotal, 0)} par an.`} />
        </>
      }
    />
  );
}
