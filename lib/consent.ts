/** Consentement aux traceurs non essentiels, stocké localement. */
export type ConsentState = "granted" | "denied" | null;

const KEY = "cv:consent";
export const CONSENT_EVENT = "cv:consent-change";
export const OPEN_CONSENT_EVENT = "cv:open-consent";

export function getConsent(): ConsentState {
  if (typeof window === "undefined") return null;
  try {
    const v = window.localStorage.getItem(KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null;
  }
}

export function setConsent(value: Exclude<ConsentState, null>): void {
  try {
    window.localStorage.setItem(KEY, value);
  } catch {
    /* stockage indisponible : le choix vaut pour la session */
  }
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: value }));
}
