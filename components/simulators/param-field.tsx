"use client";

import { useId } from "react";
import type { FieldDef, FieldUnit, NumberField, ParamValue } from "@/types/simulator";
import { InfoTip } from "@/components/ui/info-tip";
import { NumberInput } from "@/components/ui/number-input";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils/cn";
import { formatNumber } from "@/lib/utils/format";

export const UNIT_SUFFIX: Record<FieldUnit, string> = {
  eur: "€",
  eurPerMonth: "€/mois",
  eurPerYear: "€/an",
  percent: "%",
  years: "ans",
  months: "mois",
  km: "km/an",
  hours: "h",
  days: "jours",
  l100: "L/100 km",
  eurPerL: "€/L",
  coef: "",
  count: "",
};

function valueText(field: NumberField, value: number): string {
  const suffix = UNIT_SUFFIX[field.unit];
  return `${formatNumber(value, value % 1 === 0 ? 0 : Math.min(field.decimals ?? 2, 2))}${suffix ? ` ${suffix}` : ""}`;
}

export function ParamField<K extends string>({
  field,
  value,
  onChange,
}: {
  field: FieldDef<K>;
  value: ParamValue;
  onChange: (key: K, value: ParamValue) => void;
}) {
  const id = useId();

  if (field.kind === "toggle") {
    return (
      <div className="flex items-start justify-between gap-4 py-1">
        <div className="min-w-0">
          <label htmlFor={id} className="text-sm font-medium text-foreground">
            {field.label}
          </label>
          {field.help ? <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{field.help}</p> : null}
        </div>
        <Switch id={id} checked={Boolean(value)} onCheckedChange={(c) => onChange(field.key, c)} />
      </div>
    );
  }

  if (field.kind === "select") {
    const useSegmented = field.options.length <= 3;
    return (
      <fieldset className="min-w-0">
        <legend className="mb-2 flex items-center gap-1 text-sm font-medium text-foreground">
          {field.label}
          {field.help ? <InfoTip label={field.label}>{field.help}</InfoTip> : null}
        </legend>
        {useSegmented ? (
          <div className="grid gap-1 rounded-lg bg-muted p-1" style={{ gridTemplateColumns: `repeat(${field.options.length}, minmax(0, 1fr))` }}>
            {field.options.map((option) => {
              const active = value === option.value;
              return (
                <label
                  key={option.value}
                  className={cn(
                    "flex min-h-9 cursor-pointer items-center justify-center rounded-md px-2 py-1.5 text-center text-[13px] font-medium leading-tight transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ring",
                    active ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <input
                    type="radio"
                    name={id}
                    value={option.value}
                    checked={active}
                    onChange={() => onChange(field.key, option.value)}
                    className="sr-only"
                  />
                  {option.label}
                </label>
              );
            })}
          </div>
        ) : (
          <select
            value={String(value)}
            onChange={(e) => onChange(field.key, e.target.value)}
            className="h-10 w-full rounded-md border border-border-strong/70 bg-card px-3 text-[15px] text-foreground"
            aria-label={field.label}
          >
            {field.options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        )}
      </fieldset>
    );
  }

  const numeric = typeof value === "number" ? value : Number(value) || 0;
  const slider = field.slider;
  const helpId = `${id}-help`;
  return (
    <div className="min-w-0">
      <div className="mb-1.5 flex items-center gap-1">
        <label htmlFor={id} className="text-sm font-medium text-foreground">
          {field.label}
        </label>
        {field.help ? <InfoTip label={field.label}>{field.help}</InfoTip> : null}
      </div>
      <NumberInput
        id={id}
        value={numeric}
        min={field.min}
        max={field.max}
        decimals={field.decimals ?? 2}
        suffix={UNIT_SUFFIX[field.unit] || undefined}
        onChange={(v) => onChange(field.key, v)}
        describedBy={field.help ? helpId : undefined}
      />
      {field.help ? (
        <span id={helpId} className="sr-only">
          {field.help}
        </span>
      ) : null}
      {slider ? (
        <Slider
          className="mt-3"
          label={field.label}
          value={numeric}
          min={slider.min ?? field.min}
          max={slider.max ?? field.max}
          step={slider.step ?? field.step}
          valueText={valueText(field, numeric)}
          onValueChange={(v) => onChange(field.key, v)}
        />
      ) : null}
    </div>
  );
}

/** Liste de champs avec un bloc repliable pour les paramètres avancés. */
export function FieldList<K extends string>({
  fields,
  values,
  onChange,
  hidden = [],
}: {
  fields: readonly FieldDef<K>[];
  values: Record<K, ParamValue>;
  onChange: (key: K, value: ParamValue) => void;
  hidden?: readonly K[];
}) {
  const visible = fields.filter((f) => !hidden.includes(f.key));
  const main = visible.filter((f) => !f.advanced);
  const advanced = visible.filter((f) => f.advanced);
  return (
    <div className="space-y-5">
      {main.map((f) => (
        <ParamField key={f.key} field={f} value={values[f.key]} onChange={onChange} />
      ))}
      {advanced.length > 0 ? (
        <details className="group rounded-lg border border-border bg-muted/40 [&[open]]:bg-transparent">
          <summary className="flex items-center justify-between gap-2 rounded-lg px-4 py-3 text-sm font-medium text-foreground">
            Paramètres avancés
            <span className="text-xs font-normal text-muted-foreground group-open:hidden">
              {advanced.length} réglage{advanced.length > 1 ? "s" : ""}
            </span>
            <span className="hidden text-xs font-normal text-muted-foreground group-open:inline">Masquer</span>
          </summary>
          <div className="space-y-5 px-4 pb-4 pt-1">
            {advanced.map((f) => (
              <ParamField key={f.key} field={f} value={values[f.key]} onChange={onChange} />
            ))}
          </div>
        </details>
      ) : null}
    </div>
  );
}
