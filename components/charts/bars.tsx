import { formatEUR, formatPercent } from "@/lib/utils/format";
import { Swatch } from "./legend";

/** Barre empilée à 100 % en HTML (légère, lisible, accessible). */
export function StackedBar({
  items,
  label,
}: {
  items: { key: string; label: string; value: number; color: string }[];
  label: string;
}) {
  const total = items.reduce((a, i) => a + Math.max(0, i.value), 0);
  return (
    <div>
      <div className="flex h-3 w-full gap-0.5 overflow-hidden rounded-full" role="img" aria-label={label}>
        {items.map((i) =>
          i.value > 0 ? (
            <span
              key={i.key}
              className="h-full first:rounded-l-full last:rounded-r-full"
              style={{ width: `${(i.value / (total || 1)) * 100}%`, background: i.color }}
            />
          ) : null,
        )}
      </div>
      <ul className="mt-4 space-y-2.5">
        {items.map((i) => (
          <li key={i.key} className="flex items-center justify-between gap-3 text-sm">
            <span className="flex min-w-0 items-center gap-2 text-foreground">
              <Swatch color={i.color} />
              <span className="truncate">{i.label}</span>
            </span>
            <span className="tabular shrink-0 text-muted-foreground">
              <span className="font-medium text-foreground">{formatEUR(i.value, 0)}</span>
              <span className="ml-2 inline-block w-12 text-right">{formatPercent(total > 0 ? (i.value / total) * 100 : 0, 0)}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Liste avec barres proportionnelles (valeurs positives ou négatives). */
export function DivergingBars({
  items,
  decimals = 2,
}: {
  items: { key: string; label: string; value: number; strong?: boolean }[];
  decimals?: number;
}) {
  const max = Math.max(1e-9, ...items.map((i) => Math.abs(i.value)));
  return (
    <ul className="space-y-2.5">
      {items.map((i) => {
        const width = `${(Math.abs(i.value) / max) * 100}%`;
        const negative = i.value < 0;
        return (
          <li key={i.key} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 text-sm">
            <span className={i.strong ? "font-medium text-foreground" : "text-foreground/85"}>{i.label}</span>
            <span className={`tabular text-right ${i.strong ? "font-semibold" : ""} ${negative ? "text-muted-foreground" : "text-foreground"}`}>
              {formatEUR(i.value, decimals)}
            </span>
            <span className="col-span-2 h-1.5 w-full rounded-full bg-muted">
              <span
                className="block h-full rounded-full"
                style={{
                  width,
                  background: i.strong ? (negative ? "var(--danger-text)" : "var(--chart-2)") : negative ? "var(--chart-other)" : "var(--chart-1)",
                }}
              />
            </span>
          </li>
        );
      })}
    </ul>
  );
}
