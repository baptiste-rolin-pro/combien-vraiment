"use client";

import * as Popover from "@radix-ui/react-popover";
import { CircleHelp } from "lucide-react";

/** Infobulle accessible au clavier et au toucher (popover plutôt que tooltip au survol). */
export function InfoTip({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <Popover.Root>
      <Popover.Trigger
        type="button"
        aria-label={`Aide : ${label}`}
        className="inline-flex size-6 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        <CircleHelp className="size-3.5" aria-hidden="true" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side="top"
          align="start"
          sideOffset={6}
          collisionPadding={12}
          className="z-50 max-w-[300px] rounded-lg border border-border bg-card p-3 text-[13px] leading-relaxed text-card-foreground shadow-lg shadow-slate-900/5"
        >
          {children}
          <Popover.Arrow className="fill-card" />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
