import dynamic from "next/dynamic";
import type { ComponentType } from "react";

/**
 * Correspondance slug → interface du simulateur.
 * Chaque simulateur est découpé dans son propre bundle JavaScript et rendu côté serveur
 * (le HTML initial contient le formulaire et les résultats par défaut).
 */
export const simulatorComponents: Record<string, ComponentType> = {
  "cout-voiture": dynamic(() => import("./car-cost-simulator")),
  "salaire-freelance": dynamic(() => import("./freelance-simulator")),
  "heures-supplementaires": dynamic(() => import("./overtime-simulator")),
  "achat-ou-location": dynamic(() => import("./rent-vs-buy-simulator")),
  "objectif-epargne": dynamic(() => import("./savings-goal-simulator")),
  "cout-abonnements": dynamic(() => import("./subscriptions-simulator")),
  "interets-composes": dynamic(() => import("./compound-interest-simulator")),
  "rentabilite-ecommerce": dynamic(() => import("./ecommerce-simulator")),
};
