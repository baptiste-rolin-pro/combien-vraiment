import { AlertTriangle, Info } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

const TONES = {
  info: { box: "bg-primary-soft text-foreground", icon: "text-primary-text", Icon: Info },
  warning: { box: "bg-warning-soft text-foreground", icon: "text-warning-text", Icon: AlertTriangle },
  danger: { box: "bg-danger-soft text-foreground", icon: "text-danger-text", Icon: AlertTriangle },
} as const;

export function Callout({
  tone = "info",
  children,
  className,
  role,
}: {
  tone?: keyof typeof TONES;
  children: ReactNode;
  className?: string;
  role?: "status" | "alert" | "note";
}) {
  const t = TONES[tone];
  return (
    <div className={cn("flex gap-3 rounded-lg px-4 py-3 text-sm leading-relaxed", t.box, className)} role={role}>
      <t.Icon className={cn("mt-0.5 size-4 shrink-0", t.icon)} aria-hidden="true" />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
