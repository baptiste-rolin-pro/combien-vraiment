/**
 * Analyse d'une saisie numérique au format français ou international.
 * Accepte : « 1 234,56 », « 1234.56 », « 1 234 € », « -12,5 % », « 1.234,56 ».
 * Renvoie null si la saisie n'est pas un nombre exploitable.
 */
export function parseLocaleNumber(input: string): number | null {
  if (typeof input !== "string") return null;
  let s = input
    .trim()
    .replace(/[\s  ]/g, "")
    .replace(/[€%]/g, "")
    .replace(/^\+/, "")
    .replace(/[−–]/g, "-");
  if (s === "" || s === "-" || s === "," || s === ".") return null;

  const hasComma = s.includes(",");
  const hasDot = s.includes(".");
  if (hasComma && hasDot) {
    // Le dernier séparateur rencontré est le séparateur décimal.
    if (s.lastIndexOf(",") > s.lastIndexOf(".")) {
      s = s.replace(/\./g, "").replace(",", ".");
    } else {
      s = s.replace(/,/g, "");
    }
  } else if (hasComma) {
    const parts = s.split(",");
    if (parts.length > 2) return null;
    s = s.replace(",", ".");
  } else if (hasDot) {
    const parts = s.split(".");
    // « 1.234.567 » : points utilisés comme séparateurs de milliers.
    if (parts.length > 2) {
      if (parts.slice(1).every((p) => p.length === 3)) s = parts.join("");
      else return null;
    }
  }

  if (!/^-?\d*\.?\d+$|^-?\d+\.$/.test(s)) return null;
  const value = Number(s);
  return Number.isFinite(value) ? value : null;
}

/** Représentation éditable d'un nombre (virgule décimale, sans séparateur de milliers). */
export function toEditableString(value: number, maxDecimals = 2): string {
  if (!Number.isFinite(value)) return "";
  const factor = 10 ** maxDecimals;
  const rounded = Math.round(value * factor) / factor;
  return String(rounded).replace(".", ",");
}

/** Représentation affichée hors saisie : séparateurs de milliers français, sans zéros inutiles. */
export function toDisplayString(value: number, maxDecimals = 2): string {
  if (!Number.isFinite(value)) return "";
  return new Intl.NumberFormat("fr-FR", { maximumFractionDigits: maxDecimals, minimumFractionDigits: 0 }).format(value);
}
