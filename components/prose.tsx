import type { ReactNode } from "react";

/** Mise en forme des pages éditoriales et légales. */
export function Prose({ children }: { children: ReactNode }) {
  return (
    <div className="max-w-[70ch] space-y-5 text-[16px] leading-[1.75] text-foreground/85 [&_a]:text-primary-text [&_a]:underline [&_a]:underline-offset-4 [&_h2]:mt-12 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:tracking-tight [&_h2]:text-foreground [&_h3]:mt-8 [&_h3]:text-base [&_h3]:font-semibold [&_h3]:text-foreground [&_li]:pl-1 [&_strong]:font-semibold [&_strong]:text-foreground [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
      {children}
    </div>
  );
}

/** Champ à compléter par l'éditeur du site (mentions légales). */
export function ToFill({ children }: { children: ReactNode }) {
  return (
    <mark className="rounded bg-warning-soft px-1.5 py-0.5 font-medium text-warning-text">[À compléter : {children}]</mark>
  );
}
