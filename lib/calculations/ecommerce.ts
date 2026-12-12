import { finite, nonNegative, safeDiv } from "@/lib/utils/math";

/**
 * Rentabilité d'un produit e-commerce, par commande et par mois. Base de calcul : hors taxes (HT),
 * en supposant que le vendeur est assujetti à la TVA et la récupère sur ses achats.
 *
 * Hypothèses documentées :
 *  - Prix HT = prix TTC / (1 + TVA). Les frais de paiement et la commission marketplace sont calculés
 *    sur le prix TTC payé par le client et traités comme des coûts.
 *  - Une commande retournée est intégralement remboursée (CA et TVA annulés) ; le produit est remis en
 *    stock et revendable, son coût d'achat n'est donc pas perdu.
 *  - En cas de retour, les frais logistiques et de livraison aller, les frais de paiement, la commission
 *    marketplace et le coût d'acquisition sont considérés comme perdus (hypothèse prudente), et le coût
 *    du retour s'ajoute.
 *
 * Par commande passée (valeurs moyennes, taux de retour ρ) :
 *   CA HT net          = prix HT × (1 − ρ)
 *   marge brute        = (prix HT − coût d'achat HT) × (1 − ρ)
 *   coûts variables    = logistique + livraison + frais de paiement + commission + ρ × coût d'un retour
 *   contribution avant acquisition = marge brute − coûts variables
 *   marge contributive = contribution avant acquisition − CAC
 *   résultat mensuel   = commandes × marge contributive − charges fixes
 *   seuil de rentabilité (commandes) = charges fixes / marge contributive
 *   CAC max à l'équilibre = contribution avant acquisition (marge contributive nulle)
 *   ROAS min = prix TTC / CAC max  (chiffre d'affaires TTC suivi par les régies ÷ dépense publicitaire)
 */

export interface EcommerceInput {
  priceTTC: number;
  vatRatePct: number;
  purchaseCostHT: number;
  logisticsCost: number;
  shippingCost: number;
  paymentFeePct: number;
  paymentFeeFixed: number;
  marketplaceFeePct: number;
  cac: number;
  returnRatePct: number;
  returnCost: number;
  ordersPerMonth: number;
  fixedCostsMonthly: number;
}

export interface EcommerceResult {
  valid: boolean;
  error?: string;
  priceHT: number;
  vatPerOrder: number;
  netRevenueHTPerOrder: number;
  grossMarginPerOrder: number;
  paymentFees: number;
  marketplaceFees: number;
  returnCostPerOrder: number;
  variableCostsPerOrder: number;
  contributionBeforeCac: number;
  contributionPerOrder: number;
  /** Taux de marge commercial : (PV HT − coût d'achat HT) / coût d'achat HT. */
  markupRatePct: number | null;
  /** Taux de marque : (PV HT − coût d'achat HT) / PV HT. */
  marginRatePct: number | null;
  /** Marge contributive rapportée au CA HT net. */
  contributionRatePct: number | null;
  monthlyRevenueHT: number;
  monthlyRevenueTTC: number;
  monthlyGrossRevenueTTC: number;
  monthlyGrossMargin: number;
  monthlyContribution: number;
  monthlyResult: number;
  breakEvenOrders: number | null;
  breakEvenRevenueHT: number | null;
  maxCac: number;
  /** CAC maximum pour couvrir aussi les charges fixes au volume actuel. */
  maxCacWithFixed: number | null;
  minRoas: number | null;
  minRoasHT: number | null;
  /** Décomposition d'une commande moyenne (pour le graphique). */
  waterfall: { key: string; label: string; value: number }[];
}

export function calculateEcommerce(raw: EcommerceInput): EcommerceResult {
  const priceTTC = nonNegative(finite(raw.priceTTC));
  const vat = nonNegative(finite(raw.vatRatePct)) / 100;
  const cost = nonNegative(finite(raw.purchaseCostHT));
  const logistics = nonNegative(finite(raw.logisticsCost));
  const shipping = nonNegative(finite(raw.shippingCost));
  const payPct = nonNegative(finite(raw.paymentFeePct)) / 100;
  const payFixed = nonNegative(finite(raw.paymentFeeFixed));
  const mktPct = nonNegative(finite(raw.marketplaceFeePct)) / 100;
  const cac = nonNegative(finite(raw.cac));
  const rho = Math.min(nonNegative(finite(raw.returnRatePct)), 100) / 100;
  const returnCost = nonNegative(finite(raw.returnCost));
  const orders = nonNegative(finite(raw.ordersPerMonth));
  const fixed = nonNegative(finite(raw.fixedCostsMonthly));

  const priceHT = priceTTC / (1 + vat);
  const keep = 1 - rho;
  const netRevenueHTPerOrder = priceHT * keep;
  const grossMarginPerOrder = (priceHT - cost) * keep;
  const paymentFees = priceTTC > 0 ? priceTTC * payPct + payFixed : 0;
  const marketplaceFees = priceTTC * mktPct;
  const returnCostPerOrder = rho * returnCost;
  const variableCostsPerOrder = logistics + shipping + paymentFees + marketplaceFees + returnCostPerOrder;
  const contributionBeforeCac = grossMarginPerOrder - variableCostsPerOrder;
  const contributionPerOrder = contributionBeforeCac - cac;

  const breakEvenOrders =
    contributionPerOrder > 0 ? (fixed > 0 ? Math.ceil(fixed / contributionPerOrder - 1e-9) : 0) : null;
  const maxCac = contributionBeforeCac;
  const maxCacWithFixed = orders > 0 ? contributionBeforeCac - fixed / orders : null;

  return {
    valid: priceTTC > 0,
    error: priceTTC > 0 ? undefined : "Indiquez un prix de vente supérieur à zéro.",
    priceHT,
    vatPerOrder: priceTTC - priceHT,
    netRevenueHTPerOrder,
    grossMarginPerOrder,
    paymentFees,
    marketplaceFees,
    returnCostPerOrder,
    variableCostsPerOrder,
    contributionBeforeCac,
    contributionPerOrder,
    markupRatePct: cost > 0 ? ((priceHT - cost) / cost) * 100 : null,
    marginRatePct: priceHT > 0 ? ((priceHT - cost) / priceHT) * 100 : null,
    contributionRatePct: (() => {
      const r = safeDiv(contributionPerOrder, netRevenueHTPerOrder);
      return r === null ? null : r * 100;
    })(),
    monthlyRevenueHT: orders * netRevenueHTPerOrder,
    monthlyRevenueTTC: orders * netRevenueHTPerOrder * (1 + vat),
    monthlyGrossRevenueTTC: orders * priceTTC,
    monthlyGrossMargin: orders * grossMarginPerOrder,
    monthlyContribution: orders * contributionPerOrder,
    monthlyResult: orders * contributionPerOrder - fixed,
    breakEvenOrders,
    breakEvenRevenueHT: breakEvenOrders !== null ? breakEvenOrders * netRevenueHTPerOrder : null,
    maxCac,
    maxCacWithFixed,
    minRoas: maxCac > 0 ? priceTTC / maxCac : null,
    minRoasHT: maxCac > 0 ? priceHT / maxCac : null,
    waterfall: [
      { key: "revenue", label: "CA HT net des retours", value: netRevenueHTPerOrder },
      { key: "cogs", label: "Coût d'achat", value: -cost * keep },
      { key: "logistics", label: "Logistique et livraison", value: -(logistics + shipping) },
      { key: "fees", label: "Frais de paiement et commission", value: -(paymentFees + marketplaceFees) },
      { key: "returns", label: "Coût des retours", value: -returnCostPerOrder },
      { key: "cac", label: "Acquisition client", value: -cac },
      { key: "contribution", label: "Marge contributive", value: contributionPerOrder },
    ],
  };
}
