import { cn } from "@/lib/utils/cn";

export function Swatch({ color, className }: { color: string; className?: string }) {
  return <span aria-hidden="true" className={cn("inline-block size-2.5 shrink-0 rounded-[3px]", className)} style={{ background: color }} />;
}

export function InlineLegend({ items }: { items: { label: string; color: string; dashed?: boolean }[] }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-1.5">
          {item.dashed ? (
            <span aria-hidden="true" className="inline-block h-0 w-3.5 border-t-2 border-dashed" style={{ borderColor: item.color }} />
          ) : (
            <Swatch color={item.color} />
          )}
          {item.label}
        </li>
      ))}
    </ul>
  );
}
