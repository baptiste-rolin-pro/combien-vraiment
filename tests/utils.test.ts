import { describe, expect, it } from "vitest";
import { parseLocaleNumber, toDisplayString, toEditableString } from "@/lib/utils/parse";
import { formatDuration, formatEUR, formatEURCompact, formatNumber, formatPercent } from "@/lib/utils/format";
import { buildIndex, normalizeText, search } from "@/lib/utils/search";
import { decodeBase64Url, encodeBase64Url } from "@/lib/utils/encoding";
import { createFieldCodec } from "@/lib/utils/fields";
import { clamp, monthlyRateFromAnnualPct, round, safeDiv } from "@/lib/utils/math";
import { simulators } from "@/data/simulators";
import { categories } from "@/data/categories";
import type { FieldDef } from "@/types/simulator";

/** Remplace les espaces insécables (fr-FR) par des espaces simples pour comparer. */
const plain = (s: string) => s.replace(/[  ]/g, " ");

describe("parseLocaleNumber", () => {
  it.each([
    ["1234", 1234],
    ["1 234,56", 1234.56],
    ["1 234,5", 1234.5],
    ["1234.56", 1234.56],
    ["1.234,56", 1234.56],
    ["1,234.56", 1234.56],
    ["1.234.567", 1234567],
    ["12 %", 12],
    ["250 €", 250],
    ["-3,5", -3.5],
    ["−3,5", -3.5],
    ["0,5", 0.5],
    [",5", 0.5],
    ["10,", 10],
  ])("%s → %d", (input, expected) => {
    expect(parseLocaleNumber(input)).toBeCloseTo(expected, 9);
  });

  it.each(["", " ", "abc", "1,2,3", "12a", "-", "1.2.3"])("rejette « %s »", (input) => {
    expect(parseLocaleNumber(input)).toBeNull();
  });

  it("toEditableString utilise la virgule décimale", () => {
    expect(toEditableString(1234.567)).toBe("1234,57");
    expect(toEditableString(Number.NaN)).toBe("");
    expect(plain(toDisplayString(280000))).toBe("280 000");
    expect(parseLocaleNumber(toDisplayString(1234567.5))).toBeCloseTo(1234567.5, 9);
  });
});

describe("formatage français", () => {
  it("montants en euros", () => {
    expect(plain(formatEUR(1234.5))).toBe("1 235 €");
    expect(plain(formatEUR(45.5))).toBe("45,50 €");
    expect(plain(formatEUR(1234.5, 2))).toBe("1 234,50 €");
    expect(formatEUR(Number.NaN)).toBe("—");
    expect(formatEUR(null)).toBe("—");
    expect(plain(formatEUR(-0.001))).toBe("0,00 €");
  });
  it("pourcentages et nombres", () => {
    expect(plain(formatPercent(25.6))).toBe("25,6 %");
    expect(plain(formatPercent(100, 0))).toBe("100 %");
    expect(plain(formatNumber(12345.678, 1))).toBe("12 345,7");
  });
  it("montants compacts et durées", () => {
    expect(plain(formatEURCompact(12500))).toBe("13 k€");
    expect(plain(formatEURCompact(1500))).toBe("1,5 k€");
    expect(plain(formatEURCompact(5000))).toBe("5 k€");
    expect(plain(formatEURCompact(2_500_000))).toBe("2,5 M€");
    expect(formatDuration(30)).toBe("2 ans et 6 mois");
    expect(formatDuration(12)).toBe("1 an");
    expect(formatDuration(5)).toBe("5 mois");
    expect(formatDuration(null)).toBe("—");
  });
});

describe("utilitaires mathématiques", () => {
  it("division sûre, bornes et arrondi", () => {
    expect(safeDiv(1, 0)).toBeNull();
    expect(safeDiv(Number.NaN, 1)).toBeNull();
    expect(clamp(Number.NaN, 0, 10)).toBe(0);
    expect(clamp(15, 0, 10)).toBe(10);
    expect(round(1.005, 2)).toBe(1.01);
  });
  it("taux mensuel actuariel", () => {
    expect((1 + monthlyRateFromAnnualPct(6)) ** 12).toBeCloseTo(1.06, 12);
    expect(Number.isFinite(monthlyRateFromAnnualPct(-150))).toBe(true);
  });
});

describe("recherche interne", () => {
  const index = buildIndex(
    simulators.map((s) => ({
      id: s.slug,
      title: s.shortTitle,
      description: s.description,
      category: categories.find((c) => c.slug === s.category)?.name ?? "",
      keywords: s.keywords,
    })),
  );

  it("normalise accents et casse", () => {
    expect(normalizeText("  Épargne  Intérêts ")).toBe("epargne interets");
  });
  it("trouve un simulateur sans accents ni majuscules", () => {
    expect(search(index, "epargne")[0]?.id).toBeDefined();
    expect(search(index, "VOITURE")[0]?.id).toBe("cout-voiture");
    expect(search(index, "intérêts composés")[0]?.id).toBe("interets-composes");
    expect(search(index, "heures sup")[0]?.id).toBe("heures-supplementaires");
    expect(search(index, "TJM")[0]?.id).toBe("salaire-freelance");
    expect(search(index, "loyer")[0]?.id).toBe("achat-ou-location");
  });
  it("requête vide ou sans résultat", () => {
    expect(search(index, "")).toEqual([]);
    expect(search(index, "zzzzzz")).toEqual([]);
  });
});

describe("encodage des liens de partage", () => {
  it("aller-retour UTF-8", () => {
    const text = JSON.stringify([{ n: "Salle de sport – été", a: 29.99 }]);
    expect(decodeBase64Url(encodeBase64Url(text))).toBe(text);
    expect(decodeBase64Url("%%%")).toBeNull();
  });
});

describe("codec des paramètres", () => {
  type P = { amount: number; mode: string; flag: boolean };
  const fields: FieldDef<keyof P & string>[] = [
    { kind: "number", key: "amount", label: "Montant", unit: "eur", min: 0, max: 1000, step: 1 },
    { kind: "select", key: "mode", label: "Mode", options: [{ value: "a", label: "A" }, { value: "b", label: "B" }] },
    { kind: "toggle", key: "flag", label: "Option" },
  ];
  const defaults: P = { amount: 100, mode: "a", flag: false };
  const codec = createFieldCodec<P>(fields, defaults);

  it("borne les valeurs et ignore les options inconnues", () => {
    expect(codec.sanitize({ amount: 5000, mode: "z", flag: true })).toEqual({ amount: 1000, mode: "a", flag: true });
    expect(codec.sanitize({ amount: "abc" })).toEqual(defaults);
    expect(codec.sanitize(null)).toEqual(defaults);
  });
  it("sérialise et relit une URL", () => {
    const q = new URLSearchParams(codec.toQuery({ amount: 42.5, mode: "b", flag: true }));
    expect(codec.fromQuery(q)).toEqual({ amount: 42.5, mode: "b", flag: true });
    expect(codec.fromQuery(new URLSearchParams("utm_source=x"))).toBeNull();
  });
});

describe("registre des simulateurs", () => {
  it("slugs uniques, catégories et simulateurs liés valides", () => {
    const slugs = simulators.map((s) => s.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const s of simulators) {
      expect(categories.some((c) => c.slug === s.category)).toBe(true);
      for (const r of s.related) expect(slugs).toContain(r);
      expect(s.metaTitle.length).toBeLessThanOrEqual(65);
      expect(s.metaDescription.length).toBeLessThanOrEqual(160);
    }
    expect(simulators.filter((s) => s.featured)).toHaveLength(6);
  });
});
