/** Accès sûr au localStorage (navigation privée, quotas, SSR). Préfixe : « cv: ». */
export const STORAGE_PREFIX = "cv:";
const SIM_PREFIX = `${STORAGE_PREFIX}sim:`;

export function readJSON<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function writeJSON(key: string, value: unknown): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeKey(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* ignoré */
  }
}

export function simulationKey(slug: string): string {
  return `${SIM_PREFIX}${slug}`;
}

/** Supprime toutes les simulations sauvegardées sur cet appareil. Renvoie le nombre supprimé. */
export function clearAllSimulations(): number {
  if (typeof window === "undefined") return 0;
  let count = 0;
  try {
    const keys: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k?.startsWith(SIM_PREFIX)) keys.push(k);
    }
    keys.forEach((k) => window.localStorage.removeItem(k));
    count = keys.length;
  } catch {
    /* ignoré */
  }
  return count;
}

export function countSavedSimulations(): number {
  if (typeof window === "undefined") return 0;
  try {
    let n = 0;
    for (let i = 0; i < window.localStorage.length; i++) {
      if (window.localStorage.key(i)?.startsWith(SIM_PREFIX)) n++;
    }
    return n;
  } catch {
    return 0;
  }
}
