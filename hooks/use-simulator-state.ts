"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { track } from "@/lib/analytics";
import { readJSON, removeKey, simulationKey, writeJSON } from "@/lib/storage";
import type { StateCodec } from "@/lib/utils/fields";

export type StateSource = "default" | "shared" | "saved";

interface SavedPayload {
  v: 1;
  state: unknown;
  savedAt: string;
}

const COMPLETE_DELAY_MS = 2500;

/**
 * État d'un simulateur : valeurs, exemples, réinitialisation, partage par URL, sauvegarde locale
 * facultative et événements analytics (sans aucune valeur saisie).
 */
export function useSimulatorState<T>({
  slug,
  category,
  defaults,
  codec,
}: {
  slug: string;
  category: string;
  defaults: T;
  codec: StateCodec<T>;
}) {
  const [state, setState] = useState<T>(defaults);
  const [saveEnabled, setSaveEnabled] = useState(false);
  const [source, setSource] = useState<StateSource>("default");
  const started = useRef(false);
  const completed = useRef(false);
  const completeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const codecRef = useRef(codec);

  // Initialisation côté client : lien partagé en priorité, puis sauvegarde locale.
  useEffect(() => {
    const c = codecRef.current;
    const fromUrl = c.fromQuery(new URLSearchParams(window.location.search));
    let initial: T | null = null;
    let nextSource: StateSource = "default";
    let saved = false;
    if (fromUrl) {
      initial = fromUrl;
      nextSource = "shared";
    } else {
      const payload = readJSON<SavedPayload>(simulationKey(slug));
      if (payload && payload.v === 1) {
        initial = c.sanitize(payload.state);
        nextSource = "saved";
        saved = true;
      }
    }
    // Lecture d'une source externe (URL, localStorage) impossible pendant le rendu serveur.
    if (initial !== null) setState(initial);
    setSource(nextSource);
    if (saved) setSaveEnabled(true);
    track("simulator_view", { simulator: slug, category });
    return () => {
      if (completeTimer.current) clearTimeout(completeTimer.current);
    };
  }, [slug, category]);

  // Sauvegarde locale facultative.
  useEffect(() => {
    if (!saveEnabled) return;
    const id = setTimeout(() => {
      writeJSON(simulationKey(slug), { v: 1, state, savedAt: new Date().toISOString() } satisfies SavedPayload);
    }, 400);
    return () => clearTimeout(id);
  }, [state, saveEnabled, slug]);

  const markInteraction = useCallback(() => {
    if (!started.current) {
      started.current = true;
      track("simulation_start", { simulator: slug, category });
    }
    if (completed.current) return;
    if (completeTimer.current) clearTimeout(completeTimer.current);
    completeTimer.current = setTimeout(() => {
      completed.current = true;
      track("simulation_complete", { simulator: slug, category });
    }, COMPLETE_DELAY_MS);
  }, [slug, category]);

  const update = useCallback(
    (updater: (prev: T) => T) => {
      setState(updater);
      markInteraction();
    },
    [markInteraction],
  );

  const setField = useCallback(
    <K extends keyof T>(key: K, value: T[K]) => update((prev) => ({ ...prev, [key]: value })),
    [update],
  );

  const clearSharedQuery = useCallback(() => {
    if (window.location.search) {
      window.history.replaceState(window.history.state, "", window.location.pathname);
    }
  }, []);

  const reset = useCallback(() => {
    setState(defaults);
    setSource("default");
    clearSharedQuery();
    track("simulation_reset", { simulator: slug, category });
  }, [defaults, slug, category, clearSharedQuery]);

  const applyPreset = useCallback(
    (values: T) => {
      setState(codecRef.current.sanitize(values));
      setSource("default");
      clearSharedQuery();
      markInteraction();
    },
    [clearSharedQuery, markInteraction],
  );

  const toggleSave = useCallback(
    (enabled: boolean) => {
      setSaveEnabled(enabled);
      if (!enabled) removeKey(simulationKey(slug));
    },
    [slug],
  );

  const buildShareUrl = useCallback((): string => {
    const query = new URLSearchParams(codecRef.current.toQuery(state));
    return `${window.location.origin}${window.location.pathname}?${query.toString()}`;
  }, [state]);

  return { state, setState: update, setField, reset, applyPreset, saveEnabled, toggleSave, source, buildShareUrl };
}

export type SimulatorState<T> = ReturnType<typeof useSimulatorState<T>>;
