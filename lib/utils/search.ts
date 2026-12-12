/**
 * Recherche interne instantanée, sans API externe.
 * Insensible à la casse et aux accents. Tous les mots de la requête doivent être trouvés (ET logique).
 */

export function normalizeText(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[''`]/g, " ")
    .replace(/[^a-z0-9%€\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export interface SearchableItem {
  id: string;
  title: string;
  description: string;
  category: string;
  keywords: readonly string[];
}

interface IndexedItem<T> {
  item: T;
  title: string;
  description: string;
  category: string;
  keywords: string;
}

export function buildIndex<T extends SearchableItem>(items: readonly T[]): IndexedItem<T>[] {
  return items.map((item) => ({
    item,
    title: normalizeText(item.title),
    description: normalizeText(item.description),
    category: normalizeText(item.category),
    keywords: normalizeText(item.keywords.join(" ")),
  }));
}

function fieldScore(field: string, token: string, weight: number): number {
  if (!field.includes(token)) return 0;
  const words = field.split(" ");
  if (words.includes(token)) return weight * 2;
  if (words.some((w) => w.startsWith(token))) return weight * 1.5;
  return weight;
}

export function search<T extends SearchableItem>(
  index: readonly IndexedItem<T>[],
  query: string,
): T[] {
  const tokens = normalizeText(query)
    .split(" ")
    .filter((t) => t.length > 0);
  if (tokens.length === 0) return [];

  const scored: { item: T; score: number }[] = [];
  for (const entry of index) {
    let total = 0;
    let allFound = true;
    for (const token of tokens) {
      const s =
        fieldScore(entry.title, token, 5) +
        fieldScore(entry.keywords, token, 3) +
        fieldScore(entry.category, token, 2) +
        fieldScore(entry.description, token, 1);
      if (s === 0) {
        allFound = false;
        break;
      }
      total += s;
    }
    if (allFound) scored.push({ item: entry.item, score: total });
  }
  return scored.sort((a, b) => b.score - a.score).map((s) => s.item);
}
