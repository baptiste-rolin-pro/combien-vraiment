import type { ReactNode } from "react";

export function PageIntro({ title, children, eyebrow }: { title: string; children?: ReactNode; eyebrow?: ReactNode }) {
  return (
    <div className="max-w-3xl">
      {eyebrow ? <div className="mb-4">{eyebrow}</div> : null}
      <h1 className="text-balance text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-[2.6rem] sm:leading-[1.1]">
        {title}
      </h1>
      {children ? <div className="mt-4 space-y-3 text-pretty text-[17px] leading-relaxed text-muted-foreground">{children}</div> : null}
    </div>
  );
}

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto max-w-6xl px-4 sm:px-6 ${className}`}>{children}</div>;
}
