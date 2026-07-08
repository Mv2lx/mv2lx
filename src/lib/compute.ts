import type { ReservationItem } from "@/db/schema";
import { num } from "./format";

export type Totals = {
  sousTotal: number;
  remise: number;
  totalHT: number;
  tva: number;
  totalTTC: number;
};

export function computeTotals(
  items: ReservationItem[] | null | undefined,
  remise: number | string,
  tvaTaux: number | string,
): Totals {
  const list = items ?? [];
  const sousTotal = list.reduce((s, it) => s + num(it.prix) * num(it.qte), 0);
  const rem = num(remise);
  const totalHT = Math.max(0, sousTotal - rem);
  const tva = (totalHT * num(tvaTaux)) / 100;
  const totalTTC = totalHT + tva;
  return { sousTotal, remise: rem, totalHT, tva, totalTTC };
}

export const STATUTS = ["Confirmée", "Option", "Annulée", "Terminée"] as const;
export const TYPES_EVENEMENT = [
  "Mariage",
  "Fiançailles",
  "Anniversaire",
  "Conférence",
  "Séminaire",
  "Réunion",
  "Dîner",
  "Autre",
] as const;
export const MODES_PAIEMENT = [
  "Espèces",
  "Carte bancaire",
  "Virement",
  "Chèque",
  "Paiement mixte",
] as const;
export const CATEGORIES_PRESTATION = [
  "Location de salle",
  "Restauration",
  "Animation",
  "Média",
  "Technique",
  "Confort",
  "Services",
  "Autres",
] as const;

export function statutColor(statut: string): { bg: string; fg: string; dot: string } {
  switch (statut) {
    case "Confirmée":
      return { bg: "#e7f6ec", fg: "#137a3b", dot: "#22a35a" };
    case "Option":
      return { bg: "#fff2df", fg: "#b56a00", dot: "#f5a623" };
    case "Annulée":
      return { bg: "#fdeaea", fg: "#c0392b", dot: "#e74c3c" };
    case "Terminée":
      return { bg: "#e8effc", fg: "#2560c9", dot: "#3b82f6" };
    default:
      return { bg: "#eef0f4", fg: "#4a5162", dot: "#94a3b8" };
  }
}
