"use client";

import * as Popover from "@radix-ui/react-popover";
import { Check, Copy, Link2, RotateCcw, Share2, Sparkles, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { track } from "@/lib/analytics";
import { copyText } from "@/lib/utils/clipboard";
import type { Preset } from "@/types/simulator";
import type { StateSource } from "@/hooks/use-simulator-state";

/** Barre d'actions placée en tête du panneau de paramètres : exemples et réinitialisation. */
export function ParamsActions<T>({
  presets,
  onPreset,
  onReset,
}: {
  presets: readonly Preset<T>[];
  onPreset: (values: T) => void;
  onReset: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Popover.Root>
        <Popover.Trigger asChild>
          <Button variant="secondary" size="sm">
            <Sparkles aria-hidden="true" />
            Exemples
          </Button>
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content
            align="start"
            sideOffset={6}
            className="z-50 w-64 rounded-lg border border-border bg-card p-1.5 shadow-lg shadow-slate-900/5"
          >
            <p className="px-2.5 pb-1 pt-1.5 text-xs text-muted-foreground">Charger un exemple réaliste</p>
            {presets.map((p) => (
              <Popover.Close asChild key={p.id}>
                <button
                  type="button"
                  onClick={() => onPreset(p.values)}
                  className="flex w-full rounded-md px-2.5 py-2 text-left text-sm text-foreground hover:bg-muted"
                >
                  {p.label}
                </button>
              </Popover.Close>
            ))}
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
      <Button variant="ghost" size="sm" onClick={onReset}>
        <RotateCcw aria-hidden="true" />
        Réinitialiser
      </Button>
    </div>
  );
}

/** Actions sur les résultats : copier, partager, mémoriser. */
export function ResultActions({
  slug,
  getSummary,
  buildShareUrl,
  saveEnabled,
  onToggleSave,
  source,
}: {
  slug: string;
  getSummary: () => string;
  buildShareUrl: () => string;
  saveEnabled: boolean;
  onToggleSave: (enabled: boolean) => void;
  source: StateSource;
}) {
  const [copied, setCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [shareUrl, setShareUrl] = useState("");

  async function handleCopyResults() {
    const text = `${getSummary()}\n\nEstimation indicative réalisée sur Combien Vraiment ? : ${window.location.origin}${window.location.pathname}`;
    const ok = await copyText(text);
    if (ok) {
      setCopied(true);
      track("result_copy", { simulator: slug });
      setTimeout(() => setCopied(false), 2000);
    }
  }

  async function handleCopyLink() {
    const ok = await copyText(shareUrl);
    if (ok) {
      setLinkCopied(true);
      track("simulation_share", { simulator: slug, method: "clipboard" });
      setTimeout(() => setLinkCopied(false), 2000);
    }
  }

  async function handleNativeShare() {
    try {
      await navigator.share({ title: document.title, url: shareUrl });
      track("simulation_share", { simulator: slug, method: "native" });
    } catch {
      /* partage annulé */
    }
  }

  const canNativeShare = typeof navigator !== "undefined" && typeof navigator.share === "function";

  return (
    <div className="space-y-3" data-no-print>
      {source === "shared" ? (
        <p className="rounded-md bg-primary-soft px-3 py-2 text-xs text-foreground" role="status">
          Ces valeurs proviennent d&apos;un lien partagé. Modifiez-les librement : rien n&apos;est enregistré.
        </p>
      ) : null}
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="secondary" size="sm" onClick={handleCopyResults} aria-live="polite">
          {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
          {copied ? "Résultats copiés" : "Copier les résultats"}
        </Button>
        <Popover.Root onOpenChange={(open) => open && setShareUrl(buildShareUrl())}>
          <Popover.Trigger asChild>
            <Button variant="secondary" size="sm">
              <Share2 aria-hidden="true" />
              Partager
            </Button>
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Content
              align="start"
              sideOffset={6}
              collisionPadding={12}
              className="z-50 w-[min(92vw,360px)] rounded-lg border border-border bg-card p-4 shadow-lg shadow-slate-900/5"
            >
              <p className="text-sm font-medium text-foreground">Partager cette simulation</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Le lien contient les valeurs saisies dans le simulateur, et rien d&apos;autre. Toute personne qui
                l&apos;ouvre verra ces valeurs.
              </p>
              <label className="sr-only" htmlFor="share-url">
                Lien de la simulation
              </label>
              <input
                id="share-url"
                readOnly
                value={shareUrl}
                onFocus={(e) => e.currentTarget.select()}
                className="mt-3 h-9 w-full rounded-md border border-border bg-muted px-2.5 text-xs text-foreground"
              />
              <div className="mt-3 flex flex-wrap gap-2">
                <Button size="sm" onClick={handleCopyLink}>
                  {linkCopied ? <Check aria-hidden="true" /> : <Link2 aria-hidden="true" />}
                  {linkCopied ? "Lien copié" : "Copier le lien"}
                </Button>
                {canNativeShare ? (
                  <Button size="sm" variant="secondary" onClick={handleNativeShare}>
                    <Share2 aria-hidden="true" />
                    Envoyer
                  </Button>
                ) : null}
              </div>
            </Popover.Content>
          </Popover.Portal>
        </Popover.Root>
      </div>
      <div className="flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-2.5">
        <div className="min-w-0">
          <label htmlFor={`save-${slug}`} className="text-[13px] font-medium text-foreground">
            Mémoriser sur cet appareil
          </label>
          <p className="text-xs text-muted-foreground">Stocké uniquement dans votre navigateur.</p>
        </div>
        <div className="flex items-center gap-1">
          {saveEnabled ? (
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Effacer la simulation mémorisée"
              title="Effacer la simulation mémorisée"
              onClick={() => onToggleSave(false)}
            >
              <Trash2 aria-hidden="true" />
            </Button>
          ) : null}
          <Switch id={`save-${slug}`} checked={saveEnabled} onCheckedChange={onToggleSave} />
        </div>
      </div>
    </div>
  );
}
