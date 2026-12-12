"use client";

import { Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { removeKey, clearAllSimulations, countSavedSimulations } from "@/lib/storage";

/** Efface toutes les simulations mémorisées sur cet appareil (et le choix de consentement si demandé). */
export function ClearLocalData() {
  const [message, setMessage] = useState<string | null>(null);
  return (
    <div className="not-prose rounded-xl border border-border bg-card p-5">
      <p className="text-sm text-foreground">
        Supprimez en un clic toutes les simulations mémorisées dans ce navigateur, ainsi que votre choix concernant la
        mesure d&apos;audience.
      </p>
      <Button
        variant="secondary"
        className="mt-4"
        onClick={() => {
          const before = countSavedSimulations();
          clearAllSimulations();
          removeKey("cv:consent");
          setMessage(
            before > 0
              ? `${before} simulation${before > 1 ? "s" : ""} supprimée${before > 1 ? "s" : ""} de cet appareil.`
              : "Aucune simulation n'était mémorisée sur cet appareil. Les préférences locales ont été réinitialisées.",
          );
        }}
      >
        <Trash2 aria-hidden="true" />
        Effacer mes données locales
      </Button>
      {message ? (
        <p className="mt-3 text-sm text-accent-text" role="status">
          {message}
        </p>
      ) : null}
    </div>
  );
}
