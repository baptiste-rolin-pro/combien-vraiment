import type { ContentSection, FaqItem, SourceLink } from "@/types/simulator";

export function EditorialSection({ id, section }: { id: string; section: ContentSection }) {
  return (
    <section aria-labelledby={id} className="scroll-mt-24">
      <h2 id={id} className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
        {section.heading}
      </h2>
      <div className="mt-4 space-y-4 text-[16px] leading-[1.75] text-foreground/85">
        {section.paragraphs?.map((p) => (
          <p key={p.slice(0, 40)}>{p}</p>
        ))}
        {section.formulas ? (
          <ul className="space-y-2 rounded-lg border border-border bg-card p-4 text-[14px] leading-relaxed sm:p-5" aria-label="Formules">
            {section.formulas.map((f) => (
              <li key={f} className="tabular font-mono text-[13px] text-foreground">
                {f}
              </li>
            ))}
          </ul>
        ) : null}
        {section.list ? (
          <ul className="list-disc space-y-2 pl-5 marker:text-muted-foreground">
            {section.list.map((item) => (
              <li key={item.slice(0, 40)}>{item}</li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}

export function FaqSection({ id, items }: { id: string; items: FaqItem[] }) {
  return (
    <section aria-labelledby={id} className="scroll-mt-24">
      <h2 id={id} className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
        Questions fréquentes
      </h2>
      <div className="mt-4 divide-y divide-border rounded-xl border border-border bg-card">
        {items.map((item) => (
          <details key={item.question} className="group px-5">
            <summary className="flex items-start justify-between gap-4 py-4 text-[15px] font-medium text-foreground">
              <h3 className="font-medium">{item.question}</h3>
              <span
                aria-hidden="true"
                className="mt-0.5 shrink-0 text-lg leading-none text-muted-foreground transition-transform group-open:rotate-45"
              >
                +
              </span>
            </summary>
            <p className="pb-5 text-[15px] leading-relaxed text-foreground/85">{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function SourcesList({ sources }: { sources: SourceLink[] }) {
  return (
    <section aria-labelledby="sources" className="scroll-mt-24">
      <h2 id="sources" className="text-base font-semibold text-foreground">
        Sources
      </h2>
      <ul className="mt-3 space-y-2 text-sm">
        {sources.map((s) => (
          <li key={s.url}>
            <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-primary-text underline underline-offset-4">
              {s.label}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
