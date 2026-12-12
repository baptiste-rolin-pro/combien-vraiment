/**
 * Palette catégorielle des graphiques, dans un ordre fixe (jamais recyclée).
 * Validée pour le daltonisme (écart ΔE adjacent ≥ 8) en clair et en sombre.
 * Au-delà de 7 séries, les éléments sont regroupés dans « Autres ».
 */
export const SERIES_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
  "var(--chart-6)",
  "var(--chart-7)",
] as const;

export const OTHER_COLOR = "var(--chart-other)";

export interface Slice {
  key: string;
  label: string;
  value: number;
}

/** Garde les 6 plus grosses parts et regroupe le reste dans « Autres » si nécessaire. */
export function foldSlices(slices: Slice[], max = 7): (Slice & { color: string })[] {
  const positive = slices.filter((s) => s.value > 0);
  if (positive.length <= max) {
    return positive.map((s, i) => ({ ...s, color: SERIES_COLORS[i] ?? OTHER_COLOR }));
  }
  const kept = positive.slice(0, max - 1).map((s, i) => ({ ...s, color: SERIES_COLORS[i] ?? OTHER_COLOR }));
  const rest = positive.slice(max - 1).reduce((a, s) => a + s.value, 0);
  return [...kept, { key: "other", label: "Autres", value: rest, color: OTHER_COLOR }];
}
