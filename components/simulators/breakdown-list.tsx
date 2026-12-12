import { Swatch } from "@/components/charts/legend";
import { formatEUR, formatPercent } from "@/lib/utils/format";

/** Légende détaillée d'un graphique circulaire : sert aussi d'équivalent textuel. */
export function BreakdownList({
  items,
  valueLabel,
  secondaryLabel,
}: {
  items: { key: string; label: string; color: string; value: number; secondary?: number; sharePct: number }[];
  valueLabel: string;
  secondaryLabel?: string;
}) {
  // Même nombre de décimales sur toute la colonne pour un alignement lisible.
  const decimals = items.some((i) => Math.abs(i.value) >= 100) ? 0 : 2;
  return (
    <table className="tabular w-full text-sm">
      <thead className="sr-only">
        <tr>
          <th scope="col">Poste</th>
          <th scope="col">{valueLabel}</th>
          {secondaryLabel ? <th scope="col">{secondaryLabel}</th> : null}
          <th scope="col">Part</th>
        </tr>
      </thead>
      <tbody>
        {items.map((i) => (
          <tr key={i.key} className="border-b border-border last:border-0">
            <th scope="row" className="py-2 pr-2 text-left font-normal">
              <span className="flex items-center gap-2">
                <Swatch color={i.color} />
                <span className="text-foreground">{i.label}</span>
              </span>
            </th>
            <td className="py-2 pl-2 text-right font-medium text-foreground">{formatEUR(i.value, decimals)}</td>
            {secondaryLabel ? (
              <td className="hidden py-2 pl-3 text-right text-muted-foreground sm:table-cell">
                {i.secondary !== undefined ? formatEUR(i.secondary, 0) : ""}
              </td>
            ) : null}
            <td className="w-14 py-2 pl-3 text-right text-muted-foreground">{formatPercent(i.sharePct, 0)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
