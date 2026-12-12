import type { FieldDef, Params } from "@/types/simulator";
import { clamp } from "./math";
import { parseLocaleNumber } from "./parse";

/**
 * Codec générique pour les simulateurs définis par une liste de champs :
 * - sanitize : valide et borne chaque valeur (protection contre les URL ou le stockage modifiés) ;
 * - toQuery / fromQuery : sérialisation dans l'URL de partage.
 */
export interface StateCodec<T> {
  sanitize: (raw: unknown) => T;
  toQuery: (state: T) => Record<string, string>;
  fromQuery: (query: URLSearchParams) => T | null;
}

export function sanitizeWithFields<T extends Params>(
  fields: readonly FieldDef<Extract<keyof T, string>>[],
  defaults: T,
  raw: unknown,
): T {
  const source = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const out: Params = { ...defaults };
  for (const field of fields) {
    const value = source[field.key];
    if (value === undefined) continue;
    if (field.kind === "number") {
      const n = typeof value === "number" ? value : parseLocaleNumber(String(value));
      if (n !== null && Number.isFinite(n)) out[field.key] = clamp(n, field.min, field.max);
    } else if (field.kind === "select") {
      const s = String(value);
      if (field.options.some((o) => o.value === s)) out[field.key] = s;
    } else {
      out[field.key] = value === true || value === "1" || value === "true";
    }
  }
  return out as T;
}

export function createFieldCodec<T extends Params>(
  fields: readonly FieldDef<Extract<keyof T, string>>[],
  defaults: T,
): StateCodec<T> {
  return {
    sanitize: (raw) => sanitizeWithFields(fields, defaults, raw),
    toQuery: (state) => {
      const q: Record<string, string> = {};
      for (const field of fields) {
        const v = state[field.key];
        if (field.kind === "toggle") q[field.key] = v ? "1" : "0";
        else q[field.key] = String(v);
      }
      return q;
    },
    fromQuery: (query) => {
      const raw: Record<string, string> = {};
      let found = false;
      for (const field of fields) {
        const v = query.get(field.key);
        if (v !== null) {
          raw[field.key] = v;
          found = true;
        }
      }
      return found ? sanitizeWithFields(fields, defaults, raw) : null;
    },
  };
}
