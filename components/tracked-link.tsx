"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { track, type AnalyticsEvent, type AnalyticsParams } from "@/lib/analytics";

/** Lien interne qui envoie un événement analytics (si l'analytics est activé et consenti). */
export function TrackedLink({
  event,
  params,
  onClick,
  ...props
}: ComponentProps<typeof Link> & { event: AnalyticsEvent; params: AnalyticsParams }) {
  return (
    <Link
      {...props}
      onClick={(e) => {
        track(event, params);
        onClick?.(e);
      }}
    />
  );
}
