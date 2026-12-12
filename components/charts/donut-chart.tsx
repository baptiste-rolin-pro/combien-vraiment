"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { formatEUR, formatPercent } from "@/lib/utils/format";

export interface DonutDatum {
  key: string;
  label: string;
  value: number;
  color: string;
}

interface TooltipPayload {
  payload?: DonutDatum;
}

function DonutTooltip({ active, payload, total }: { active?: boolean; payload?: TooltipPayload[]; total: number }) {
  const d = payload?.[0]?.payload;
  if (!active || !d) return null;
  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 text-xs shadow-lg shadow-slate-900/5">
      <p className="font-medium text-foreground">{d.label}</p>
      <p className="tabular mt-0.5 text-muted-foreground">
        {formatEUR(d.value)} ({formatPercent(total > 0 ? (d.value / total) * 100 : 0)})
      </p>
    </div>
  );
}

export default function DonutChart({ data, height = 220 }: { data: DonutDatum[]; height?: number }) {
  const total = data.reduce((a, d) => a + d.value, 0);
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="label"
            innerRadius="62%"
            outerRadius="96%"
            startAngle={90}
            endAngle={-270}
            stroke="var(--card)"
            strokeWidth={2}
            isAnimationActive={false}
          >
            {data.map((d) => (
              <Cell key={d.key} fill={d.color} />
            ))}
          </Pie>
          <Tooltip content={<DonutTooltip total={total} />} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
