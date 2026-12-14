"use client";

import { Bar, BarChart as RBarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export type Series = { key: string; label: string; color: string };

type Props = {
  data: Record<string, string | number>[];
  xKey: string;
  series: Series[];
  stacked?: boolean;
  horizontal?: boolean;
  height?: number;
  format?: "number" | "kes";
  ariaLabel: string;
};

const fmtNumber = new Intl.NumberFormat("en-KE");
function fmt(value: number, format: Props["format"], compact = false) {
  if (format === "kes") {
    if (compact) return value >= 1_000_000 ? `${(value / 1_000_000).toFixed(1)}M` : value >= 1000 ? `${Math.round(value / 1000)}K` : String(value);
    return `KES ${fmtNumber.format(Math.round(value))}`;
  }
  return fmtNumber.format(value);
}

/** Bar chart in the HR-Link style. Values for "kes" are whole shillings. */
export function BarChart({ data, xKey, series, stacked, horizontal, height = 280, format = "number", ariaLabel }: Props) {
  return (
    <figure aria-label={ariaLabel} className="w-full" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <RBarChart data={data} layout={horizontal ? "vertical" : "horizontal"} margin={{ top: 8, right: 12, bottom: 0, left: horizontal ? 8 : 0 }} barCategoryGap="22%">
          <CartesianGrid stroke="var(--color-line)" strokeDasharray="3 3" vertical={horizontal} horizontal={!horizontal} />
          {horizontal ? (
            <>
              <XAxis type="number" tickFormatter={(v) => fmt(v, format, true)} tick={{ fill: "var(--color-muted)", fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey={xKey} width={96} tick={{ fill: "var(--color-ink)", fontSize: 12 }} axisLine={false} tickLine={false} />
            </>
          ) : (
            <>
              <XAxis dataKey={xKey} tick={{ fill: "var(--color-muted)", fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tickFormatter={(v) => fmt(v, format, true)} tick={{ fill: "var(--color-muted)", fontSize: 12 }} axisLine={false} tickLine={false} width={48} />
            </>
          )}
          <Tooltip
            cursor={{ fill: "var(--color-teal-50)" }}
            formatter={(v, name) => [fmt(Number(v), format), name]}
            contentStyle={{ borderRadius: 9, border: "1px solid var(--color-line)", boxShadow: "var(--shadow-card)", fontSize: 13 }}
          />
          {series.length > 1 && <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />}
          {series.map((s, i) => (
            <Bar
              key={s.key}
              dataKey={s.key}
              name={s.label}
              fill={s.color}
              stackId={stacked ? "a" : undefined}
              radius={stacked ? (i === series.length - 1 ? (horizontal ? [0, 5, 5, 0] : [5, 5, 0, 0]) : 0) : horizontal ? [0, 5, 5, 0] : [5, 5, 0, 0]}
              maxBarSize={horizontal ? 22 : 44}
            />
          ))}
        </RBarChart>
      </ResponsiveContainer>
    </figure>
  );
}
