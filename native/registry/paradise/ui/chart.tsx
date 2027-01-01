import * as React from "react";
import {
  type GestureResponderEvent,
  Platform,
  type StyleProp,
  Text,
  View,
  type ViewStyle,
} from "react-native";
import Animated from "react-native-reanimated";
import Svg, { Circle, G, Line, Path, Polyline, Rect, Text as Words } from "react-native-svg";
import { chartColour } from "@/registry/paradise/lib/data-look";
import { seen } from "@/registry/paradise/lib/colour";
import { FONTS, letters, moves, type Theme, useTheme, web } from "@/registry/paradise/lib/theme";

export type Series = {
  key: string;
  label: string;
  /** `chart-1` to `chart-5`, or a colour of the theme. Without it they go in order. */
  color?: string;
};
export type ChartRow = Record<string, string | number>;
type Common = {
  /** What the chart says, for those who do not see it. */
  label: string;
  data: readonly ChartRow[];
  series: readonly Series[];
  x: string;
  format?: (n: number) => string;
  height?: number;
  legend?: boolean;
  style?: StyleProp<ViewStyle>;
};
type Kind = "bar" | "line" | "area";
const plain = (n: number) => n.toLocaleString("en");

/** Round steps for about five marks, from zero or below to the highest value. */
export function ticks(low: number, high: number): number[] {
  const raw = (Math.max(high, 0) - Math.min(low, 0)) / 4 || 1;
  const ten = 10 ** Math.floor(Math.log10(raw));
  const step = ([1, 2, 2.5, 5, 10].find((m) => m * ten >= raw * 0.999999) ?? 10) * ten;
  const from = Math.floor(Math.min(low, 0) / step);
  const to = Math.max(Math.ceil(high / step), from + 1);
  return Array.from({ length: to - from + 1 }, (_, i) => Math.round((from + i) * step * 1e6) / 1e6);
}
/** A smooth line through the points that never goes past one of them. */
export function smooth(points: readonly (readonly [number, number])[]): string {
  const n = points.length;
  const first = points[0];
  if (!first) return "";
  if (n < 3) return `M${points.map((p) => p.join(" ")).join("L")}`;
  const slope = points.slice(1).map(([x, y], i) => {
    const [px, py] = points[i] as readonly [number, number];
    return (y - py) / (x - px || 1);
  });
  const at: number[] = points.map((_, i) => {
    const a = slope[i - 1];
    const b = slope[i];
    if (a === undefined || b === undefined) return 0;
    const least = Math.min(Math.abs(a), Math.abs(b), Math.abs(a + b) / 4);
    return (Math.sign(a) + Math.sign(b)) * least;
  });
  // The ends lean as their neighbour lets them.
  at[0] = (3 * (slope[0] as number) - (at[1] as number)) / 2;
  at[n - 1] = (3 * (slope[n - 2] as number) - (at[n - 2] as number)) / 2;
  let d = `M${first[0]} ${first[1]}`;
  for (let i = 1; i < n; i++) {
    const [x0, y0] = points[i - 1] as readonly [number, number];
    const [x1, y1] = points[i] as readonly [number, number];
    const third = (x1 - x0) / 3;
    d += `C${x0 + third} ${y0 + third * (at[i - 1] as number)} ${x1 - third} ${y1 - third * (at[i] as number)} ${x1} ${y1}`;
  }
  return d;
}
/** A bar with its upper corners a little round. */
const bar = (x: number, y: number, w: number, h: number, r: number) => {
  const c = Math.max(0, Math.min(r, w / 2, h));
  return `M${x} ${y + h}V${y + c}Q${x} ${y} ${x + c} ${y}H${x + w - c}Q${x + w} ${y} ${x + w} ${y + c}V${y + h}Z`;
};

function Legend({ series, square = true }: { series: readonly Series[]; square?: boolean }) {
  const t = useTheme();
  return (
    <View role="list" style={{ flexDirection: "row", flexWrap: "wrap", columnGap: 16, rowGap: 4 }}>
      {series.map((s, i) => (
        <View
          key={s.key}
          role="listitem"
          style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
        >
          <View
            style={{
              width: square ? 10 : 14,
              height: square ? 10 : 2,
              borderRadius: 2,
              backgroundColor: chartColour(t, s.color, i),
            }}
          />
          <Text style={letters(t, { size: t.size.fsSmall, ink: "mutedForeground" })}>
            {s.label}
          </Text>
        </View>
      ))}
    </View>
  );
}
const popup = (t: Theme): ViewStyle => ({
  position: "absolute",
  minWidth: 144,
  paddingHorizontal: 12,
  paddingVertical: 8,
  borderRadius: Math.min(t.radius.pop, 10),
  borderWidth: t.line.pop,
  borderColor: t.colors.edge,
  backgroundColor: t.colors.popover,
  boxShadow: "0px 4px 16px 0px rgba(0, 0, 0, 0.18)",
});
/** The box by the finger or the mouse. Its marks and its order are those of the chart. */
function Tip({
  label,
  rows,
  style,
  onLayout,
}: {
  label?: string;
  rows: readonly { key: string; label: string; color: string; value: string }[];
  style: ViewStyle;
  onLayout?: (width: number) => void;
}) {
  const t = useTheme();
  const words = letters(t, { size: t.size.fsSmall, ink: "popoverForeground" });
  return (
    <View
      testID="chart-tip"
      pointerEvents="none"
      aria-live="polite"
      onLayout={(e) => onLayout?.(e.nativeEvent.layout.width)}
      style={[popup(t), style]}
    >
      {label !== undefined && (
        <Text style={[words, { fontWeight: "600", marginBottom: 4 }]}>{label}</Text>
      )}
      {rows.map((r) => (
        <View key={r.key} style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <View style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: r.color }} />
          <Text style={[words, { color: t.colors.mutedForeground }]}>{r.label}</Text>
          <Text
            style={[
              words,
              {
                marginStart: "auto",
                paddingStart: 12,
                fontWeight: "600",
                fontVariant: ["tabular-nums"],
              },
            ]}
          >
            {r.value}
          </Text>
        </View>
      ))}
    </View>
  );
}
const RISES = {
  from: { transform: [{ scaleY: 0 }] },
  to: { transform: [{ scaleY: 1 }] },
};
const DRAWN = { from: { width: "0%" }, to: { width: "100%" } } as const;
const MARGIN = { top: 6, right: 6, bottom: 24 };

function Plot({
  kind,
  stacked,
  data,
  series,
  x,
  format = plain,
  height = 240,
  label,
}: Common & { kind: Kind; stacked?: boolean }) {
  const t = useTheme();
  const [width, setWidth] = React.useState(320);
  const [at, setAt] = React.useState<number | null>(null);
  const [tipWide, setTipWide] = React.useState(144);
  const values = data.map((d) => series.map((s) => Number(d[s.key]) || 0));
  const tops = values.map((row) =>
    stacked ? row.reduce((n, v) => n + v, 0) : Math.max(...row, 0),
  );
  const marks = ticks(Math.min(0, ...values.flat()), Math.max(0, ...tops));
  const low = marks[0] ?? 0;
  const high = marks.at(-1) ?? 1;
  const size = t.size.fsSmall;
  // Room for the longest number, so none is cut and the bars start in line.
  const left = Math.max(Math.max(...marks.map((m) => format(m).length)) * size * 0.6 + 10, 28);
  const wide = Math.max(1, width - left - MARGIN.right);
  const tall = Math.max(1, height - MARGIN.top - MARGIN.bottom);
  const n = data.length;
  const band = wide / Math.max(1, n);
  const xAt = (i: number) =>
    kind === "bar" ? left + band * (i + 0.5) : left + (n > 1 ? (wide * i) / (n - 1) : wide / 2);
  const yAt = (v: number) => MARGIN.top + tall - ((v - low) / (high - low || 1)) * tall;
  const names = data.map((d) => String(d[x]));
  const nameWide = Math.max(0, ...names.map((s) => s.length)) * size * 0.6 + 18;
  const every = Math.max(
    1,
    Math.ceil(nameWide / (kind === "bar" ? band : wide / Math.max(1, n - 1))),
  );
  const grid = seen(t.colors.foreground, 0.13);
  const font = FONTS.sans ? { fontFamily: FONTS.sans } : null;

  const nearest = (px: number) => {
    if (!n) return;
    const i =
      kind === "bar"
        ? Math.floor((px - left) / band)
        : Math.round(((px - left) / wide) * (n - 1 || 1));
    setAt(Math.max(0, Math.min(n - 1, i)));
  };
  const touch = (e: GestureResponderEvent) => nearest(e.nativeEvent.locationX);
  const said = `${label}. ${data
    .map(
      (d, i) =>
        `${names[i]}: ${series.map((s) => `${s.label} ${format(Number(d[s.key]))}`).join(", ")}`,
    )
    .join(". ")}`;

  const group = band * 0.72;
  const thick = Math.max(
    1,
    Math.min(36, stacked ? group : (group - 2 * (series.length - 1)) / series.length),
  );
  const drawn = series.map((s, k) => {
    const color = chartColour(t, s.color, k);
    if (kind === "bar")
      return (
        <G key={s.key}>
          {values.map((row, i) => {
            const v = row[k] ?? 0;
            const under = stacked ? row.slice(0, k).reduce((a, b) => a + b, 0) : 0;
            const y = yAt(under + Math.max(0, v));
            const h = Math.abs(yAt(under + v) - yAt(under));
            const from = stacked
              ? xAt(i) - thick / 2
              : xAt(i) - (thick * series.length + 2 * (series.length - 1)) / 2 + k * (thick + 2);
            return (
              <Path
                // oxlint-disable-next-line react/no-array-index-key
                key={i}
                d={bar(from, y, thick, h, !stacked || k === series.length - 1 ? 3 : 0)}
                fill={color}
                stroke={stacked ? t.colors.card : undefined}
                strokeWidth={stacked ? 1.5 : 0}
              />
            );
          })}
        </G>
      );
    const points = values.map((row, i) => [xAt(i), yAt(row[k] ?? 0)] as const);
    const line = smooth(points);
    return (
      <G key={s.key}>
        {kind === "area" && points.length > 1 && (
          <Path
            d={`${line}L${points.at(-1)?.[0]} ${yAt(0)}L${points[0]?.[0]} ${yAt(0)}Z`}
            fill={color}
            fillOpacity={0.16}
          />
        )}
        <Path d={line} fill="none" stroke={color} strokeWidth={2.25} />
      </G>
    );
  });
  const tipLeft =
    at === null
      ? 0
      : xAt(at) + 12 + tipWide > width
        ? Math.max(0, xAt(at) - 12 - tipWide)
        : xAt(at) + 12;
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={said}
      testID="chart-plot"
      onLayout={(e) => setWidth(e.nativeEvent.layout.width || 320)}
      // The numbers run from left to right in every language, as on the web.
      style={{ height, minWidth: 0, direction: "ltr" }}
      onStartShouldSetResponder={() => true}
      onResponderGrant={touch}
      onResponderMove={touch}
      onResponderTerminationRequest={() => true}
      {...web({
        onMouseMove: (e: { nativeEvent: { offsetX: number } }) => nearest(e.nativeEvent.offsetX),
        onMouseLeave: () => setAt(null),
      })}
    >
      <View pointerEvents="none" style={{ position: "absolute", left: 0, top: 0 }}>
        <Svg width={width} height={height}>
          {marks.map((m) => (
            <G key={m}>
              <Line x1={left} x2={left + wide} y1={yAt(m)} y2={yAt(m)} stroke={grid} />
              <Words
                x={left - 6}
                y={yAt(m) + size * 0.35}
                textAnchor="end"
                fontSize={size}
                fill={t.colors.mutedForeground}
                {...font}
              >
                {format(m)}
              </Words>
            </G>
          ))}
          <Line x1={left} x2={left + wide} y1={yAt(0)} y2={yAt(0)} stroke={t.colors.input} />
          {names.map((name, i) =>
            i % every ? null : (
              <Words
                // oxlint-disable-next-line react/no-array-index-key
                key={i}
                x={xAt(i)}
                y={height - 6}
                textAnchor={
                  kind !== "bar" && i === 0
                    ? "start"
                    : kind !== "bar" && i === n - 1
                      ? "end"
                      : "middle"
                }
                fontSize={size}
                fill={t.colors.mutedForeground}
                {...font}
              >
                {name}
              </Words>
            ),
          )}
          {at !== null && kind === "bar" && (
            <Rect
              x={left + band * at}
              y={MARGIN.top}
              width={band}
              height={tall}
              fill={t.colors.accent}
            />
          )}
          {at !== null && kind !== "bar" && (
            <Line
              x1={xAt(at)}
              x2={xAt(at)}
              y1={MARGIN.top}
              y2={MARGIN.top + tall}
              stroke={t.colors.input}
            />
          )}
        </Svg>
      </View>
      <Animated.View
        pointerEvents="none"
        style={[
          { position: "absolute", left: 0, top: 0, height, overflow: "hidden", width: "100%" },
          !t.still &&
            (kind === "bar"
              ? {
                  transformOrigin: `50% ${yAt(0)}px`,
                  animationName: RISES,
                  animationDuration: 450,
                  animationTimingFunction: t.ease,
                }
              : { animationName: DRAWN, animationDuration: 500, animationTimingFunction: t.ease }),
        ]}
      >
        <Svg width={width} height={height}>
          {drawn}
          {at !== null &&
            kind !== "bar" &&
            series.map((s, k) => (
              <Circle
                key={s.key}
                cx={xAt(at)}
                cy={yAt(values[at]?.[k] ?? 0)}
                r={4.5}
                fill={chartColour(t, s.color, k)}
                stroke={t.colors.card}
                strokeWidth={2}
              />
            ))}
        </Svg>
      </Animated.View>
      {at !== null && (
        <Tip
          label={names[at]}
          rows={series.map((s, k) => ({
            key: s.key,
            label: s.label,
            color: chartColour(t, s.color, k),
            value: format(values[at]?.[k] ?? 0),
          }))}
          style={{ left: tipLeft, top: MARGIN.top }}
          onLayout={setTipWide}
        />
      )}
    </View>
  );
}
function Frame({ kind, stacked, ...p }: Common & { kind: Kind; stacked?: boolean }) {
  return (
    <View style={[{ alignSelf: "stretch", minWidth: 0, gap: 12 }, p.style]}>
      {(p.legend ?? p.series.length > 1) && <Legend series={p.series} square={kind !== "line"} />}
      <Plot {...p} kind={kind} stacked={stacked} />
    </View>
  );
}
/** Bars from zero. `stacked` lays the series on each other. */
export function BarChartView({ stacked = false, ...p }: Common & { stacked?: boolean }) {
  return <Frame {...p} kind="bar" stacked={stacked} />;
}
export function LineChartView(p: Common) {
  return <Frame {...p} kind="line" />;
}
export function AreaChartView(p: Common) {
  return <Frame {...p} kind="area" />;
}
/** A piece of a ring from `from` to `to`, in parts of a turn from twelve o'clock. */
function arc(from: number, to: number, inner: number, outer: number, c: number) {
  const point = (part: number, r: number) => {
    const a = part * 2 * Math.PI - Math.PI / 2;
    return `${c + r * Math.cos(a)} ${c + r * Math.sin(a)}`;
  };
  // A whole ring cannot be one arc.
  const end = Math.min(to, from + 0.9999);
  const big = end - from > 0.5 ? 1 : 0;
  return `M${point(from, outer)}A${outer} ${outer} 0 ${big} 1 ${point(end, outer)}L${point(end, inner)}A${inner} ${inner} 0 ${big} 0 ${point(from, inner)}Z`;
}
const COMES = {
  from: { opacity: 0, transform: [{ rotate: "-40deg" }] },
  to: { opacity: 1, transform: [{ rotate: "0deg" }] },
};
/** Parts of a whole, up to five. The numbers stand beside it, since nobody can read an angle. */
export function DonutChart({
  label,
  parts,
  total,
  totalLabel,
  format = plain,
  style,
}: {
  label: string;
  parts: readonly { label: string; value: number; color?: string }[];
  total?: string;
  totalLabel?: string;
  format?: (n: number) => string;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const [at, setAt] = React.useState<number | null>(null);
  const sum = parts.reduce((n, p) => n + p.value, 0) || 1;
  let done = 0;
  const words = letters(t, { size: t.size.fsControl });
  const held = at === null ? undefined : parts[at];
  return (
    <View
      accessibilityLabel={label}
      {...web({ role: "figure" })}
      style={[
        {
          alignSelf: "stretch",
          flexDirection: "row",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "center",
          columnGap: 24,
          rowGap: 16,
        },
        style,
      ]}
    >
      <View style={{ width: 160, height: 160, direction: "ltr" }}>
        <Animated.View
          aria-hidden
          style={
            !t.still && {
              animationName: COMES,
              animationDuration: 500,
              animationTimingFunction: t.ease,
            }
          }
        >
          <Svg width={160} height={160}>
            {parts.map((p, i) => {
              const from = done;
              done += Math.max(0, p.value) / sum;
              return p.value > 0 ? (
                <Path
                  key={p.label}
                  testID={`slice ${p.label}`}
                  d={arc(from, done, 52, 78, 80)}
                  fill={chartColour(t, p.color, i)}
                  stroke={t.colors.card}
                  strokeWidth={2.5}
                  onPress={() => setAt((now) => (now === i ? null : i))}
                  {...web({ onMouseEnter: () => setAt(i), onMouseLeave: () => setAt(null) })}
                />
              ) : null;
            })}
          </Svg>
        </Animated.View>
        <View
          pointerEvents="none"
          style={{ position: "absolute", inset: 0, alignItems: "center", justifyContent: "center" }}
        >
          <Text
            style={[
              letters(t, { role: "title", size: 20, lead: 1.2 }),
              { fontVariant: ["tabular-nums"] },
            ]}
          >
            {total ?? format(parts.reduce((n, p) => n + p.value, 0))}
          </Text>
          {totalLabel && (
            <Text style={letters(t, { size: 11, ink: "mutedForeground" })}>{totalLabel}</Text>
          )}
        </View>
        {held && at !== null && (
          <Tip
            rows={[
              {
                key: held.label,
                label: held.label,
                color: chartColour(t, held.color, at),
                value: format(held.value),
              },
            ]}
            style={{ left: 8, top: 0 }}
          />
        )}
      </View>
      <View role="list" style={{ flexGrow: 1, flexBasis: 144, minWidth: 144, gap: 6 }}>
        {parts.map((p, i) => {
          const share = Math.round((p.value / sum) * 100);
          return (
            <View
              key={p.label}
              role="listitem"
              accessible
              accessibilityLabel={`${p.label}: ${format(p.value)}, ${share}%`}
              style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
            >
              <View
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 2,
                  backgroundColor: chartColour(t, p.color, i),
                }}
              />
              <Text numberOfLines={1} style={[words, { flex: 1, minWidth: 0 }]}>
                {p.label}
              </Text>
              <Text style={[words, { fontWeight: "600", fontVariant: ["tabular-nums"] }]}>
                {format(p.value)}
              </Text>
              <Text
                style={[
                  letters(t, { size: t.size.fsSmall, ink: "mutedForeground" }),
                  {
                    minWidth: 40,
                    textAlign: t.rtl ? "left" : "right",
                    fontVariant: ["tabular-nums"],
                  },
                ]}
              >
                {`${share}%`}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}
/**
 * Things in order of size, with their names and numbers written out, so no axis is needed. One colour, since length says it
 * all. With `top` the smaller ones are added up into one line at the end.
 */
export function RankBars({
  label,
  items,
  top,
  rest = "Other",
  format = plain,
  style,
}: {
  label: string;
  items: readonly { label: string; value: number }[];
  top?: number;
  rest?: string;
  format?: (n: number) => string;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const lines = rank(items, top, rest);
  const most = Math.max(...lines.map((l) => l.value), 0) || 1;
  const words = letters(t, { size: t.size.fsControl });
  return (
    <View
      role="list"
      accessibilityLabel={label}
      style={[{ alignSelf: "stretch", minWidth: 0, gap: 10 }, style]}
    >
      {lines.map((l) => (
        <View
          key={l.label}
          role="listitem"
          accessible
          accessibilityLabel={`${l.label}: ${format(l.value)}`}
          style={{ minWidth: 0, gap: 4 }}
        >
          <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 12 }}>
            <Text numberOfLines={1} style={[words, { flexShrink: 1 }]}>
              {l.label}
            </Text>
            <Text style={[words, { fontWeight: "600", fontVariant: ["tabular-nums"] }]}>
              {format(l.value)}
            </Text>
          </View>
          <View
            style={{
              height: 8,
              overflow: "hidden",
              borderRadius: 4,
              backgroundColor: t.colors.muted,
            }}
          >
            <Animated.View
              style={[
                moves(t, ["width"], t.time.pop),
                {
                  height: "100%",
                  width: `${(Math.max(0, l.value) / most) * 100}%`,
                  borderTopEndRadius: 4,
                  borderBottomEndRadius: 4,
                  backgroundColor: l.other ? t.colors.mutedForeground : chartColour(t, "chart-1"),
                },
              ]}
            />
          </View>
        </View>
      ))}
    </View>
  );
}
/** The largest first. Past `top` the others are one line, which stays at the end however large it is. */
export function rank(
  items: readonly { label: string; value: number }[],
  top?: number,
  rest = "Other",
): { label: string; value: number; other?: boolean }[] {
  const sorted = [...items].sort((a, b) => b.value - a.value);
  if (top === undefined || sorted.length <= top + 1) return sorted;
  const value = sorted.slice(top).reduce((n, i) => n + i.value, 0);
  return [...sorted.slice(0, top), { label: rest, value, other: true }];
}
/** A small line without axes, beside a number. */
export function Sparkline({
  values,
  label,
  color,
  style,
}: {
  values: readonly number[];
  label: string;
  color?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const [low, high] = [Math.min(...values), Math.max(...values)];
  const at = values
    .map(
      (v, i) =>
        `${(i / Math.max(1, values.length - 1)) * 100},${28 - ((v - low) / (high - low || 1)) * 24}`,
    )
    .join(" ");
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={label}
      style={[{ height: 32, alignSelf: "stretch", direction: "ltr" }, style]}
    >
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 100 32"
        preserveAspectRatio="none"
        {...(Platform.OS === "web" && { "aria-hidden": true })}
      >
        <Polyline
          points={at}
          fill="none"
          stroke={chartColour(t, color ?? "chart-1")}
          strokeWidth={2}
          vectorEffect="non-scaling-stroke"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </Svg>
    </View>
  );
}
