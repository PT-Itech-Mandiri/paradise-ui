"use client";
import { cn } from "cn";
import * as React from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { popup } from "@/registry/paradise/lib/look";

export type Series = {
  key: string;
  label: string;
  /** A colour of the theme. Without it they go in order. */ color?: string;
};
export type ChartRow = Record<string, string | number>;
const COLOURS = [1, 2, 3, 4, 5].map((n) => `var(--chart-${n})`);
const colour = (s: Series, i: number) => s.color ?? COLOURS[i % COLOURS.length] ?? "currentColor";
type Common = {
  /** What the chart says, for those who do not see it. */
  label: string;
  data: readonly ChartRow[];
  series: readonly Series[];
  x: string;
  format?: (n: number) => string;
  height?: number;
  legend?: boolean;
  className?: string;
};
function Legend({ series, square = true }: { series: readonly Series[]; square?: boolean }) {
  return (
    <ul className="m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-(length:--fs-small) text-muted-foreground">
      {series.map((s, i) => (
        <li key={s.key} className="flex items-center gap-1.5">
          <span
            aria-hidden
            style={{ background: colour(s, i) }}
            className={square ? "size-2.5 rounded-[2px]" : "h-0.5 w-3.5 rounded-full"}
          />
          {s.label}
        </li>
      ))}
    </ul>
  );
}
type TipProps = {
  active?: boolean;
  label?: string | number;
  payload?: readonly { dataKey?: unknown; name?: unknown; value?: unknown }[];
};
/** The box under the mouse. Its marks and its order are those of the chart. */
function Tip({
  active,
  label,
  payload,
  series,
  format,
}: TipProps & { series: readonly Series[]; format: (n: number) => string }) {
  if (!active || !payload?.length) return null;
  return (
    <div
      className={cn(
        popup,
        "min-w-36 rounded-[min(var(--r-pop),10px)] px-3 py-2 text-(length:--fs-small) shadow-[0_4px_16px_rgb(0_0_0/0.18)]",
      )}
    >
      {label !== undefined && <p className="mb-1 font-semibold">{label}</p>}
      {payload.map((p) => {
        const i = series.findIndex((s) => s.key === (p.dataKey ?? p.name) || s.key === p.name);
        const s = series[i];
        if (!s) return null;
        return (
          <p key={s.key} className="flex items-center gap-2">
            <span
              aria-hidden
              style={{ background: colour(s, i) }}
              className="size-2 rounded-[2px]"
            />
            <span className="text-muted-foreground">{s.label}</span>
            <span className="ml-auto pl-3 font-semibold tabular-nums">
              {format(Number(p.value))}
            </span>
          </p>
        );
      })}
    </div>
  );
}
/** The numbers as a table for a screen reader. */
function Numbers({
  label,
  data,
  series,
  x,
  format,
}: Required<Pick<Common, "label" | "data" | "series" | "x" | "format">>) {
  return (
    <div className="sr-only">
      <table>
        <caption>{label}</caption>
        <thead>
          <tr>
            <th scope="col">{x}</th>
            {series.map((s) => (
              <th key={s.key} scope="col">
                {s.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((d) => (
            <tr key={String(d[x])}>
              <th scope="row">{d[x]}</th>
              {series.map((s) => (
                <td key={s.key}>{format(Number(d[s.key]))}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
const plain = (n: number) => n.toLocaleString("en");
function Frame({
  height,
  legend,
  series,
  className,
  children,
  kind,
  ...rest
}: Common & { kind: string; children: React.ReactElement }) {
  return (
    <figure
      data-slot="chart"
      data-kind={kind}
      className={cn("m-0 flex min-w-0 flex-col gap-3", className)}
    >
      {(legend ?? series.length > 1) && <Legend series={series} square={kind !== "line"} />}
      <div
        aria-hidden
        style={{ height: height ?? 240 }}
        className="min-w-0 text-(length:--fs-small) [&_*:focus]:outline-none"
      >
        <ResponsiveContainer
          width="100%"
          height="100%"
          initialDimension={{ width: 480, height: height ?? 240 }}
        >
          {children}
        </ResponsiveContainer>
      </div>
      <Numbers {...rest} series={series} format={rest.format ?? plain} />
    </figure>
  );
}
const still = () =>
  typeof matchMedia === "undefined" || matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Room for the longest number, so none is cut and the bars start in line. */
const room = (p: Common, stacked = false) => {
  const top = Math.max(
    ...p.data.map((d) =>
      p.series.reduce(
        (n, s) => (stacked ? n + Number(d[s.key]) : Math.max(n, Number(d[s.key]))),
        0,
      ),
    ),
  );
  return Math.max((p.format ?? plain)(Math.ceil(top * 1.25)).length * 7 + 10, 28);
};
const axes = (p: Common, stacked = false) => [
  <CartesianGrid
    key="grid"
    vertical={false}
    stroke="color-mix(in oklab, var(--foreground) 13%, transparent)"
  />,
  <XAxis
    key="x"
    dataKey={p.x}
    tick={{ fill: "var(--muted-foreground)" }}
    tickLine={false}
    axisLine={{ stroke: "var(--input)" }}
    tickMargin={8}
    minTickGap={18}
  />,
  <YAxis
    key="y"
    tick={{ fill: "var(--muted-foreground)" }}
    tickLine={false}
    axisLine={false}
    tickMargin={6}
    width={room(p, stacked)}
    tickCount={5}
    tickFormatter={(n: number) => (p.format ?? plain)(n)}
  />,
];
const margin = { top: 6, right: 6, bottom: 0, left: 0 };

/** Bars from zero. `stacked` lays the series on each other. */
export function BarChartView({ stacked = false, ...p }: Common & { stacked?: boolean }) {
  return (
    <Frame kind="bar" {...p}>
      <BarChart
        data={[...p.data]}
        margin={margin}
        barGap={2}
        barCategoryGap="28%"
        accessibilityLayer={false}
      >
        {axes(p, stacked)}
        <Tooltip
          cursor={{ fill: "var(--accent)" }}
          isAnimationActive={false}
          content={<Tip series={p.series} format={p.format ?? plain} />}
        />
        {p.series.map((s, i) => (
          <Bar
            key={s.key}
            dataKey={s.key}
            stackId={stacked ? "all" : undefined}
            fill={colour(s, i)}
            stroke={stacked ? "var(--card)" : undefined}
            strokeWidth={stacked ? 1.5 : 0}
            radius={!stacked || i === p.series.length - 1 ? [3, 3, 0, 0] : 0}
            maxBarSize={36}
            isAnimationActive={!still()}
            animationDuration={450}
          />
        ))}
      </BarChart>
    </Frame>
  );
}
export function LineChartView(p: Common) {
  return (
    <Frame kind="line" {...p}>
      <LineChart data={[...p.data]} margin={margin} accessibilityLayer={false}>
        {axes(p)}
        <Tooltip
          cursor={{ stroke: "var(--input)" }}
          isAnimationActive={false}
          content={<Tip series={p.series} format={p.format ?? plain} />}
        />
        {p.series.map((s, i) => (
          <Line
            key={s.key}
            dataKey={s.key}
            type="monotone"
            stroke={colour(s, i)}
            strokeWidth={2.25}
            dot={false}
            activeDot={{ r: 4.5, stroke: "var(--card)", strokeWidth: 2 }}
            isAnimationActive={!still()}
            animationDuration={500}
          />
        ))}
      </LineChart>
    </Frame>
  );
}
export function AreaChartView(p: Common) {
  return (
    <Frame kind="area" {...p}>
      <AreaChart data={[...p.data]} margin={margin} accessibilityLayer={false}>
        {axes(p)}
        <Tooltip
          cursor={{ stroke: "var(--input)" }}
          isAnimationActive={false}
          content={<Tip series={p.series} format={p.format ?? plain} />}
        />
        {p.series.map((s, i) => (
          <Area
            key={s.key}
            dataKey={s.key}
            type="monotone"
            stroke={colour(s, i)}
            strokeWidth={2.25}
            fill={colour(s, i)}
            fillOpacity={0.16}
            activeDot={{ r: 4.5, stroke: "var(--card)", strokeWidth: 2 }}
            isAnimationActive={!still()}
            animationDuration={500}
          />
        ))}
      </AreaChart>
    </Frame>
  );
}
/** Parts of a whole, up to five. The numbers stand beside it, since nobody can read an angle. */
export function DonutChart({
  label,
  parts,
  total,
  totalLabel,
  format = plain,
  className,
}: {
  label: string;
  parts: readonly { label: string; value: number; color?: string }[];
  total?: string;
  totalLabel?: string;
  format?: (n: number) => string;
  className?: string;
}) {
  const sum = parts.reduce((n, p) => n + p.value, 0);
  const series = parts.map((p) => ({ key: p.label, label: p.label, color: p.color }));
  return (
    <figure
      data-slot="chart"
      data-kind="donut"
      aria-label={label}
      className={cn("m-0 flex flex-wrap items-center gap-x-6 gap-y-4", className)}
    >
      <div aria-hidden className="relative mx-auto size-40 shrink-0 [&_*:focus]:outline-none">
        <PieChart width={160} height={160} accessibilityLayer={false}>
          <Tooltip isAnimationActive={false} content={<Tip series={series} format={format} />} />
          <Pie
            rootTabIndex={-1}
            data={[...parts]}
            dataKey="value"
            nameKey="label"
            innerRadius={52}
            outerRadius={78}
            startAngle={90}
            endAngle={-270}
            stroke="var(--card)"
            strokeWidth={2.5}
            isAnimationActive={!still()}
            animationDuration={500}
          >
            {series.map((s, i) => (
              <Cell key={s.key} fill={colour(s, i)} />
            ))}
          </Pie>
        </PieChart>
        <span className="pointer-events-none absolute inset-0 -z-0 flex flex-col items-center justify-center leading-tight">
          <span className="text-xl font-heading font-(weight:--w-title) tabular-nums">
            {total ?? format(sum)}
          </span>
          {totalLabel && <span className="text-[11px] text-muted-foreground">{totalLabel}</span>}
        </span>
      </div>
      <ul className="m-0 flex min-w-36 flex-1 list-none flex-col gap-1.5 p-0 text-(length:--fs-control)">
        {parts.map((p, i) => (
          <li key={p.label} className="flex items-center gap-2">
            <span
              aria-hidden
              style={{ background: colour(series[i] ?? { key: "", label: "" }, i) }}
              className="size-2.5 rounded-[2px]"
            />
            <span className="min-w-0 flex-1 truncate">{p.label}</span>
            <span className="font-semibold tabular-nums">{format(p.value)}</span>
            <span className="w-10 text-right text-(length:--fs-small) text-muted-foreground tabular-nums">
              {Math.round((p.value / sum) * 100)}%
            </span>
          </li>
        ))}
      </ul>
    </figure>
  );
}
/** A small line without axes, beside a number. */
export function Sparkline({
  values,
  label,
  color = "var(--chart-1)",
  className,
}: {
  values: readonly number[];
  label: string;
  color?: string;
  className?: string;
}) {
  const [low, high] = [Math.min(...values), Math.max(...values)];
  const at = values
    .map(
      (v, i) => `${(i / (values.length - 1)) * 100},${28 - ((v - low) / (high - low || 1)) * 24}`,
    )
    .join(" ");
  return (
    <svg
      data-slot="sparkline"
      role="img"
      aria-label={label}
      viewBox="0 0 100 32"
      preserveAspectRatio="none"
      className={cn("h-8 w-full", className)}
    >
      <polyline
        points={at}
        fill="none"
        stroke={color}
        strokeWidth={2}
        vectorEffect="non-scaling-stroke"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}
