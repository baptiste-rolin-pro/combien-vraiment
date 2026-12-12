import type { SimulatorContent } from "@/types/simulator";
import { achatOuLocation } from "./achat-ou-location";
import { coutAbonnements } from "./cout-abonnements";
import { coutVoiture } from "./cout-voiture";
import { heuresSupplementaires } from "./heures-supplementaires";
import { interetsComposes } from "./interets-composes";
import { objectifEpargne } from "./objectif-epargne";
import { rentabiliteEcommerce } from "./rentabilite-ecommerce";
import { salaireFreelance } from "./salaire-freelance";

/** Contenus éditoriaux, indexés par slug de simulateur. */
export const simulatorContent: Record<string, SimulatorContent> = {
  "cout-voiture": coutVoiture,
  "salaire-freelance": salaireFreelance,
  "heures-supplementaires": heuresSupplementaires,
  "achat-ou-location": achatOuLocation,
  "objectif-epargne": objectifEpargne,
  "cout-abonnements": coutAbonnements,
  "interets-composes": interetsComposes,
  "rentabilite-ecommerce": rentabiliteEcommerce,
};
