"use client";

import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils/cn";
import { formatNumber } from "@/lib/utils/format";
import { parseLocaleNumber, toDisplayString, toEditableString } from "@/lib/utils/parse";

/**
 * Champ numérique au format français (virgule décimale acceptée, ainsi que le point).
 * - Pendant la saisie, la valeur n'est transmise que si elle est valide et dans les bornes.
 * - À la sortie du champ, la valeur est bornée et reformatée.
 */
export function NumberInput({
  id,
  value,
  onChange,
  min,
  max,
  decimals = 2,
  suffix,
  className,
  describedBy,
  ariaLabel,
}: {
  id?: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  decimals?: number;
  suffix?: string;
  className?: string;
  describedBy?: string;
  ariaLabel?: string;
}) {
  const [text, setText] = useState(() => toDisplayString(value, decimals));
  const [error, setError] = useState<string | null>(null);
  const focused = useRef(false);
  const errorId = useId();

  // Synchronise l'affichage quand la valeur change de l'extérieur (slider, exemple, réinitialisation).
  useEffect(() => {
    if (!focused.current) setText(toDisplayString(value, decimals));
  }, [value, decimals]);

  const rangeMessage = `Saisissez une valeur entre ${formatNumber(min, decimals > 0 && min % 1 !== 0 ? decimals : 0)} et ${formatNumber(max, 0)}.`;

  function handleChange(next: string) {
    setText(next);
    if (next.trim() === "") {
      setError("Ce champ est vide : la dernière valeur valide est conservée.");
      return;
    }
    const parsed = parseLocaleNumber(next);
    if (parsed === null) {
      setError("Saisissez un nombre, par exemple 1250 ou 12,5.");
      return;
    }
    if (parsed < min || parsed > max) {
      setError(rangeMessage);
      return;
    }
    setError(null);
    onChange(parsed);
  }

  function handleBlur() {
    focused.current = false;
    const parsed = parseLocaleNumber(text);
    const next = parsed === null ? value : Math.min(max, Math.max(min, parsed));
    if (next !== value) onChange(next);
    setText(toDisplayString(next, decimals));
    setError(null);
  }

  return (
    <div className={className}>
      <div
        className={cn(
          "flex h-10 items-center rounded-md border bg-card transition-colors focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15",
          error ? "border-danger-text" : "border-border-strong/70",
        )}
      >
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          spellCheck={false}
          value={text}
          aria-label={ariaLabel}
          aria-invalid={error ? true : undefined}
          aria-describedby={[describedBy, error ? errorId : undefined].filter(Boolean).join(" ") || undefined}
          onFocus={() => {
            focused.current = true;
            setText(toEditableString(value, decimals));
          }}
          onChange={(e) => handleChange(e.target.value)}
          onBlur={handleBlur}
          onKeyDown={(e) => {
            if (e.key === "Enter") (e.target as HTMLInputElement).blur();
          }}
          className="tabular h-full w-full min-w-0 rounded-md bg-transparent px-3 text-[15px] font-medium text-foreground outline-none"
        />
        {suffix ? (
          <span className="pointer-events-none select-none whitespace-nowrap pr-3 text-sm text-muted-foreground">
            {suffix}
          </span>
        ) : null}
      </div>
      {error ? (
        <p id={errorId} className="mt-1.5 text-xs text-danger-text" role="status">
          {error}
        </p>
      ) : null}
    </div>
  );
}
