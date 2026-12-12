"use client";

import Link from "next/link";
import Script from "next/script";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { GA_ID } from "@/lib/analytics";
import { CONSENT_EVENT, getConsent, OPEN_CONSENT_EVENT, setConsent, type ConsentState } from "@/lib/consent";

function subscribe(callback: () => void) {
  window.addEventListener(CONSENT_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(CONSENT_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function useConsent(): ConsentState | "unknown" {
  return useSyncExternalStore(subscribe, getConsent, () => "unknown" as const);
}

/**
 * Bandeau de consentement et chargement conditionnel de Google Analytics 4.
 * Rien n'est affiché ni chargé tant que NEXT_PUBLIC_GA_ID n'est pas défini.
 */
export function ConsentAndAnalytics() {
  const consent = useConsent();
  const [forceOpen, setForceOpen] = useState(false);

  useEffect(() => {
    const onOpen = () => setForceOpen(true);
    window.addEventListener(OPEN_CONSENT_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, onOpen);
  }, []);

  // Retrait du consentement : désactive immédiatement l'envoi de données par gtag.
  useEffect(() => {
    if (!GA_ID) return;
    (window as unknown as Record<string, unknown>)[`ga-disable-${GA_ID}`] = consent !== "granted";
  }, [consent]);

  if (!GA_ID) return null;
  const showBanner = consent === null || forceOpen;

  return (
    <>
      {consent === "granted" ? (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
          <Script id="ga4-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${GA_ID}',{allow_google_signals:false,allow_ad_personalization_signals:false});`}
          </Script>
        </>
      ) : null}
      {showBanner && consent !== "unknown" ? (
        <div
          role="dialog"
          aria-live="polite"
          aria-label="Gestion des cookies de mesure d'audience"
          className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-xl rounded-xl border border-border bg-card p-4 shadow-2xl sm:p-5"
        >
          <p className="text-sm leading-relaxed text-foreground">
            Nous aimerions mesurer l&apos;audience du site avec Google Analytics pour l&apos;améliorer. Les montants que
            vous saisissez ne sont jamais transmis.{" "}
            <Link href="/confidentialite" className="text-primary-text underline underline-offset-4">
              En savoir plus
            </Link>
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button
              size="sm"
              onClick={() => {
                setConsent("granted");
                setForceOpen(false);
              }}
            >
              Accepter la mesure d&apos;audience
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                setConsent("denied");
                setForceOpen(false);
              }}
            >
              Refuser
            </Button>
          </div>
        </div>
      ) : null}
    </>
  );
}

/** Lien du pied de page pour rouvrir le choix (affiché seulement si l'analytics est configuré). */
export function ConsentManageButton() {
  if (!GA_ID) return null;
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))}
      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
    >
      Gérer les cookies
    </button>
  );
}
