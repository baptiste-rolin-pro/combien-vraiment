"use client";

import { useMemo } from "react";
import { DivergingBars } from "@/components/charts/bars";
import { Callout } from "@/components/ui/callout";
import { useSimulatorState } from "@/hooks/use-simulator-state";
import { calculateEcommerce, type EcommerceInput } from "@/lib/calculations/ecommerce";
import { createFieldCodec } from "@/lib/utils/fields";
import { formatEUR, formatNumber, formatPercent } from "@/lib/utils/format";
import type { FieldDef, Preset } from "@/types/simulator";
import { FieldList } from "./param-field";
import { ChartCard, Insight, LiveSummary, PanelHeading, ResultHero, SimulatorShell, StatGrid } from "./shell";
import { ParamsActions, ResultActions } from "./toolbar";

type State = EcommerceInput & Record<string, number>;

const FIELDS: FieldDef<keyof EcommerceInput & string>[] = [
  { kind: "number", key: "priceTTC", label: "Prix de vente TTC", unit: "eur", min: 0, max: 100000, step: 0.5, decimals: 2, slider: { max: 300, step: 0.5 } },
  {
    kind: "number",
    key: "vatRatePct",
    label: "Taux de TVA",
    unit: "percent",
    min: 0,
    max: 30,
    step: 0.1,
    decimals: 1,
    help: "En France : 20 % (taux normal), 10 %, 5,5 % ou 2,1 % selon les produits. Indiquez 0 si vous bénéficiez de la franchise en base de TVA.",
  },
  { kind: "number", key: "purchaseCostHT", label: "Coût d'achat du produit HT", unit: "eur", min: 0, max: 100000, step: 0.1, decimals: 2, slider: { max: 200, step: 0.5 } },
  {
    kind: "number",
    key: "logisticsCost",
    label: "Frais logistiques par commande",
    unit: "eur",
    min: 0,
    max: 1000,
    step: 0.1,
    decimals: 2,
    help: "Préparation, emballage, stockage rapportés à une commande.",
  },
  {
    kind: "number",
    key: "shippingCost",
    label: "Frais de livraison par commande",
    unit: "eur",
    min: 0,
    max: 1000,
    step: 0.1,
    decimals: 2,
    help: "Coût d'expédition que vous payez. Si le client paie la livraison, incluez ce montant dans le prix de vente TTC.",
  },
  {
    kind: "number",
    key: "paymentFeePct",
    label: "Frais de paiement",
    unit: "percent",
    min: 0,
    max: 15,
    step: 0.05,
    decimals: 2,
    help: "Commission du prestataire de paiement, en pourcentage du montant payé par le client.",
  },
  {
    kind: "number",
    key: "marketplaceFeePct",
    label: "Commission marketplace",
    unit: "percent",
    min: 0,
    max: 60,
    step: 0.5,
    decimals: 1,
    help: "Commission prélevée par la place de marché sur le prix TTC. Indiquez 0 si vous vendez sur votre propre site.",
  },
  {
    kind: "number",
    key: "cac",
    label: "Coût d'acquisition par commande",
    unit: "eur",
    min: 0,
    max: 10000,
    step: 0.5,
    decimals: 2,
    slider: { max: 60, step: 0.5 },
    help: "Dépenses marketing divisées par le nombre de commandes (CAC). Pour un client qui commande plusieurs fois, rapportez le coût à chaque commande.",
  },
  { kind: "number", key: "returnRatePct", label: "Taux de retour", unit: "percent", min: 0, max: 100, step: 0.5, decimals: 1, slider: { max: 40, step: 0.5 } },
  {
    kind: "number",
    key: "returnCost",
    label: "Coût moyen d'un retour",
    unit: "eur",
    min: 0,
    max: 1000,
    step: 0.1,
    decimals: 2,
    help: "Étiquette retour, contrôle et reconditionnement. Le remboursement du client est déjà pris en compte via le taux de retour.",
  },
  { kind: "number", key: "ordersPerMonth", label: "Commandes par mois", unit: "count", min: 0, max: 1000000, step: 1, decimals: 0, slider: { max: 2000, step: 10 } },
  {
    kind: "number",
    key: "fixedCostsMonthly",
    label: "Charges fixes mensuelles",
    unit: "eurPerMonth",
    min: 0,
    max: 1000000,
    step: 10,
    decimals: 0,
    help: "Abonnement à la plateforme, outils, hébergement, comptabilité, rémunération éventuelle : tout ce qui ne dépend pas du nombre de commandes.",
  },
  {
    kind: "number",
    key: "paymentFeeFixed",
    label: "Frais de paiement fixes par transaction",
    unit: "eur",
    min: 0,
    max: 10,
    step: 0.01,
    decimals: 2,
    advanced: true,
  },
];

const DEFAULTS: State = {
  priceTTC: 49.9,
  vatRatePct: 20,
  purchaseCostHT: 14,
  logisticsCost: 2.5,
  shippingCost: 5.9,
  paymentFeePct: 1.5,
  marketplaceFeePct: 0,
  cac: 9,
  returnRatePct: 8,
  returnCost: 7,
  ordersPerMonth: 300,
  fixedCostsMonthly: 1500,
  paymentFeeFixed: 0.25,
};

const PRESETS: Preset<State>[] = [
  { id: "site", label: "Boutique en propre, produit à 49,90 €", values: { ...DEFAULTS } },
  {
    id: "marketplace",
    label: "Vente sur marketplace (commission 15 %)",
    values: { ...DEFAULTS, priceTTC: 34.9, purchaseCostHT: 9, marketplaceFeePct: 15, paymentFeePct: 0, paymentFeeFixed: 0, cac: 3, ordersPerMonth: 600, fixedCostsMonthly: 400 },
  },
  {
    id: "mode",
    label: "Mode en ligne, beaucoup de retours",
    values: { ...DEFAULTS, priceTTC: 79, purchaseCostHT: 22, returnRatePct: 30, returnCost: 8, cac: 18, ordersPerMonth: 450, fixedCostsMonthly: 4000 },
  },
];

const CODEC = createFieldCodec<State>(FIELDS, DEFAULTS);

export default function EcommerceSimulator() {
  const sim = useSimulatorState<State>({ slug: "rentabilite-ecommerce", category: "entrepreneuriat", defaults: DEFAULTS, codec: CODEC });
  const s = sim.state;
  const r = useMemo(() => calculateEcommerce(s), [s]);
  const profitable = r.monthlyResult >= 0;

  const summary = () =>
    [
      "Rentabilité de ma boutique en ligne",
      `Prix de vente : ${formatEUR(s.priceTTC, 2)} TTC (${formatEUR(r.priceHT, 2)} HT)`,
      `Marge contributive par commande : ${formatEUR(r.contributionPerOrder, 2)}`,
      `Résultat mensuel estimé : ${formatEUR(r.monthlyResult, 0)}`,
      `Seuil de rentabilité : ${r.breakEvenOrders !== null ? `${formatNumber(r.breakEvenOrders, 0)} commandes par mois` : "non atteignable"}`,
      `CAC maximum à l'équilibre : ${formatEUR(r.maxCac, 2)}`,
      `ROAS minimum : ${r.minRoas !== null ? formatNumber(r.minRoas, 2) : "—"}`,
    ].join("\n");

  return (
    <SimulatorShell
      mobileSummary={{ label: "Résultat mensuel", value: formatEUR(r.monthlyResult, 0) }}
      params={
        <>
          <PanelHeading id="params-title" actions={<ParamsActions presets={PRESETS} onPreset={sim.applyPreset} onReset={sim.reset} />}>
            Votre produit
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
              label="Résultat mensuel estimé"
              value={r.monthlyResult}
              tone={profitable ? "positive" : "negative"}
              format={(v) => formatEUR(v, 0)}
              caption={
                <>
                  Pour {formatNumber(s.ordersPerMonth, 0)} commandes : {formatEUR(r.monthlyRevenueHT, 0)} de chiffre
                  d&apos;affaires HT ({formatEUR(r.monthlyRevenueTTC, 0)} TTC) après retours, moins{" "}
                  {formatEUR(s.fixedCostsMonthly, 0)} de charges fixes.
                </>
              }
            >
              <ResultActions
                slug="rentabilite-ecommerce"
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
                {
                  label: "Marge contributive par commande",
                  value: formatEUR(r.contributionPerOrder, 2),
                  hint: r.contributionRatePct !== null ? `${formatPercent(r.contributionRatePct, 1)} du CA HT` : undefined,
                  emphasis: true,
                },
                {
                  label: "Seuil de rentabilité",
                  value: r.breakEvenOrders !== null ? `${formatNumber(r.breakEvenOrders, 0)} cmd/mois` : "Non atteignable",
                  hint: r.breakEvenRevenueHT !== null ? `${formatEUR(r.breakEvenRevenueHT, 0)} de CA HT` : "marge par commande négative",
                },
                {
                  label: "CAC maximum à l'équilibre",
                  value: formatEUR(r.maxCac, 2),
                  hint: r.maxCacWithFixed !== null ? `${formatEUR(r.maxCacWithFixed, 2)} pour couvrir aussi les charges fixes` : undefined,
                },
                {
                  label: "ROAS minimum",
                  value: r.minRoas !== null ? formatNumber(r.minRoas, 2) : "—",
                  hint: r.minRoas !== null ? "CA TTC ÷ dépense publicitaire" : "aucune marge pour la publicité",
                },
                { label: "Marge brute par commande", value: formatEUR(r.grossMarginPerOrder, 2), hint: "après retours" },
                {
                  label: "Taux de marque",
                  value: formatPercent(r.marginRatePct, 1),
                  hint: r.markupRatePct !== null ? `taux de marge : ${formatPercent(r.markupRatePct, 0)}` : undefined,
                },
              ]}
            />

            {r.contributionPerOrder < 0 ? (
              <Callout tone="danger">
                Chaque commande coûte plus qu&apos;elle ne rapporte : augmenter les volumes creuserait les pertes. Revoyez le
                prix, le coût d&apos;achat ou le coût d&apos;acquisition.
              </Callout>
            ) : null}

            <ChartCard title="Décomposition d'une commande moyenne" description="Montants HT, retours pris en compte">
              <DivergingBars
                items={r.waterfall.map((w) => ({ key: w.key, label: w.label, value: w.value, strong: w.key === "revenue" || w.key === "contribution" }))}
              />
            </ChartCard>

            <Insight>
              <p>
                Après tous les coûts variables, chaque commande vous rapporte{" "}
                <strong>{formatEUR(r.contributionPerOrder, 2)}</strong>.{" "}
                {r.breakEvenOrders !== null
                  ? `Il faut ${formatNumber(r.breakEvenOrders, 0)} commandes par mois pour couvrir vos charges fixes.`
                  : "Dans ces conditions, aucun volume ne permet de couvrir les charges fixes."}
              </p>
              {r.minRoas !== null ? (
                <p>
                  Si vos campagnes publicitaires génèrent moins de {formatNumber(r.minRoas, 2)} € de chiffre d&apos;affaires
                  TTC pour 1 € dépensé, chaque vente issue de la publicité vous fait perdre de l&apos;argent.
                </p>
              ) : null}
            </Insight>
            <LiveSummary text={`Résultat mensuel estimé : ${formatEUR(r.monthlyResult, 0)}. Marge par commande : ${formatEUR(r.contributionPerOrder, 2)}.`} />
          </>
        )
      }
    />
  );
}
