"use client";

import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatEUR, formatEURCompact } from "@/lib/utils/format";

export interface SeriesDef {
  key: string;
  label: string;
  color: string;
  type: "area" | "line";
  stackId?: string;
  dashed?: boolean;
}

type Row = Record<string, number>;

interface TooltipEntry {
  dataKey?: string | number;
  value?: number;
}

function SeriesTooltip({
  active,
  payload,
  label,
  series,
  xLabel,
}: {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: number | string;
  series: SeriesDef[];
  xLabel: (x: number) => string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="min-w-44 rounded-lg border border-border bg-card px-3 py-2 text-xs shadow-lg shadow-slate-900/5">
      <p className="mb-1.5 font-medium text-foreground">{xLabel(Number(label))}</p>
      <ul className="space-y-1">
        {series.map((s) => {
          const entry = payload.find((p) => p.dataKey === s.key);
          if (!entry || typeof entry.value !== "number") return null;
          return (
            <li key={s.key} className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <span aria-hidden="true" className="inline-block size-2 rounded-[2px]" style={{ background: s.color }} />
                {s.label}
              </span>
              <span className="tabular font-medium text-foreground">{formatEUR(entry.value, 0)}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default function TimeSeriesChart({
  data,
  xKey,
  series,
  height = 260,
  xLabel = (x) => `Année ${x}`,
  xTick = (x) => String(x),
  referenceX,
}: {
  data: Row[];
  xKey: string;
  series: SeriesDef[];
  height?: number;
  xLabel?: (x: number) => string;
  xTick?: (x: number) => string;
  referenceX?: number | null;
}) {
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
          <XAxis
            dataKey={xKey}
            type="number"
            domain={["dataMin", "dataMax"]}
            tickFormatter={(v: number) => xTick(v)}
            tick={{ fill: "var(--chart-axis)", fontSize: 11 }}
            tickLine={false}
            axisLine={{ stroke: "var(--chart-grid)" }}
            allowDecimals={false}
            minTickGap={16}
          />
          <YAxis
            tickFormatter={(v: number) => formatEURCompact(v)}
            tick={{ fill: "var(--chart-axis)", fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            width={56}
          />
          <Tooltip
            cursor={{ stroke: "var(--chart-axis)", strokeWidth: 1, strokeDasharray: "3 3" }}
            content={<SeriesTooltip series={series} xLabel={xLabel} />}
          />
          {referenceX !== undefined && referenceX !== null ? (
            <ReferenceLine x={referenceX} stroke="var(--chart-axis)" strokeDasharray="4 4" />
          ) : null}
          {series.map((s) =>
            s.type === "area" ? (
              <Area
                key={s.key}
                type="monotone"
                dataKey={s.key}
                name={s.label}
                stackId={s.stackId}
                stroke={s.color}
                strokeWidth={2}
                fill={s.color}
                fillOpacity={0.18}
                isAnimationActive={false}
                activeDot={{ r: 4, strokeWidth: 2, stroke: "var(--card)" }}
              />
            ) : (
              <Line
                key={s.key}
                type="monotone"
                dataKey={s.key}
                name={s.label}
                stroke={s.color}
                strokeWidth={2}
                strokeDasharray={s.dashed ? "5 4" : undefined}
                dot={false}
                isAnimationActive={false}
                activeDot={{ r: 4, strokeWidth: 2, stroke: "var(--card)" }}
              />
            ),
          )}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
