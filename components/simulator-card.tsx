import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { categoryMap } from "@/data/categories";
import { cn } from "@/lib/utils/cn";
import type { SimulatorMeta } from "@/types/simulator";
import { TrackedLink } from "./tracked-link";

export function SimulatorCard({
  simulator,
  headingLevel = "h3",
  fromSlug,
  className,
}: {
  simulator: SimulatorMeta;
  headingLevel?: "h2" | "h3";
  /** Si défini, le clic est suivi comme « simulateur complémentaire ». */
  fromSlug?: string;
  className?: string;
}) {
  const Heading = headingLevel;
  const href = `/simulateurs/${simulator.slug}`;
  const inner = (
    <>
      <div className="flex items-start justify-between gap-3">
        <span className="flex size-10 items-center justify-center rounded-lg bg-primary-soft text-primary-text">
          <Icon name={simulator.icon} className="size-5" />
        </span>
        <span className="text-xs text-muted-foreground">{categoryMap[simulator.category].name}</span>
      </div>
      <Heading className="mt-5 text-[15px] font-semibold leading-snug tracking-tight text-foreground">{simulator.shortTitle}</Heading>
      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{simulator.description}</p>
      <span className="mt-auto pt-5 text-sm font-medium text-primary-text">Lancer le calcul</span>
    </>
  );
  const classes = cn(
    "group flex h-full flex-col rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/40",
    className,
  );
  return fromSlug ? (
    <TrackedLink href={href} className={classes} event="related_simulator_click" params={{ simulator: fromSlug, target: simulator.slug }}>
      {inner}
    </TrackedLink>
  ) : (
    <Link href={href} className={classes}>
      {inner}
    </Link>
  );
}
