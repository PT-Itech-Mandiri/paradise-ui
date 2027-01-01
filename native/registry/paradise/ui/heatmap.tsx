import * as React from "react";
import {
  type GestureResponderEvent,
  Pressable,
  type StyleProp,
  Text,
  View,
  type ViewStyle,
} from "react-native";
import Animated from "react-native-reanimated";
import { mix, seen } from "@/registry/paradise/lib/colour";
import { feel } from "@/registry/paradise/lib/feel";
import { IconChevronLeft, IconChevronRight } from "@/registry/paradise/lib/icons";
import { letters, useTheme, web } from "@/registry/paradise/lib/theme";
import { IconButton } from "@/registry/paradise/ui/icon-button";

const DAY = 86_400_000;
const time = (iso: string) => Date.parse(`${iso}T00:00:00Z`);
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
/** `n` days after a day, both as 2026-03-04. */
export const dayAfter = (day: string, n: number) => iso(time(day) + n * DAY);
/** Weeks that end with the one `end` is in, the oldest first. Each has seven days; those after `end` are null. */
export function weeksTo(end: string, n: number, weekStart = 1): (string | null)[][] {
  const t = time(end);
  const first = t - ((new Date(t).getUTCDay() - weekStart + 7) % 7) * DAY;
  return Array.from({ length: n }, (_, w) =>
    Array.from({ length: 7 }, (_d, d) => {
      const at = first + ((w - n + 1) * 7 + d) * DAY;
      return at > t ? null : iso(at);
    }),
  );
}
/** Days in a row: the run that reaches to `end`, and the longest there was. A day that is not over yet does not break a run. */
export function streaks(days: Readonly<Record<string, number>>, end: string) {
  const on = Object.keys(days)
    .filter((d) => (days[d] ?? 0) > 0 && d <= end)
    .sort();
  let [best, run, before] = [0, 0, ""];
  for (const d of on) {
    run = before && dayAfter(before, 1) === d ? run + 1 : 1;
    best = Math.max(best, run);
    before = d;
  }
  const now = before === end || (before && dayAfter(before, 1) === end) ? run : 0;
  return { now, best };
}
/** 0 for nothing, then one more for every step that is reached. */
export const levelOf = (n: number, steps: readonly number[]) => steps.filter((s) => n >= s).length;
const CELL = 14;
const GAP = 3;
const SIDE = 34;
const STEP = CELL + GAP;

function Square({ level, delay }: { level: number; delay: number }) {
  const t = useTheme();
  const size = level ? 0.34 + level * 0.165 : 0;
  return (
    <View
      style={{
        width: CELL,
        height: CELL,
        borderRadius: 3,
        backgroundColor: seen(t.colors.foreground, 0.1),
      }}
    >
      {level > 0 && (
        <Animated.View
          style={[
            {
              width: CELL,
              height: CELL,
              borderRadius: 3,
              backgroundColor: mix(t.colors.primary, (level * 16 + 36) / 100, t.colors.card),
              transform: [{ scale: size }],
            },
            !t.still && {
              animationName: {
                from: { transform: [{ scale: 0 }] },
                to: { transform: [{ scale: size }] },
              },
              animationDuration: t.time.pop,
              animationDelay: delay,
              animationFillMode: "backwards",
              animationTimingFunction: t.ease,
            },
          ]}
        />
      )}
    </View>
  );
}

/**
 * A year of days. The more was done on a day, the larger and darker its square, so it reads without colour as well. A press
 * picks a day and the line below says what it is; in a browser the arrows go from day to day. It shows the weeks there is room
 * for and has a pager for the others.
 */
export function Heatmap({
  label,
  days,
  end,
  weeks = 53,
  steps = [1, 3, 6, 10],
  unit = ["entry", "entries"],
  weekStart = 1,
  locale = "en-GB",
  onPick,
  style,
}: {
  label: string;
  /** How much on which day, by dates like 2026-03-04. */
  days: Readonly<Record<string, number>>;
  /** The last day, like 2026-12-31. */
  end: string;
  weeks?: number;
  /** From how many on a square gets its first, second, third and fourth size. */
  steps?: readonly [number, number, number, number];
  /** One and several of what is counted. */
  unit?: readonly [string, string];
  /** 0 for Sunday, 1 for Monday. */
  weekStart?: number;
  locale?: string;
  onPick?: (day: string, count: number) => void;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const [width, setWidth] = React.useState(0);
  const all = React.useMemo(() => weeksTo(end, weeks, weekStart), [end, weeks, weekStart]);
  const fit = Math.max(4, Math.min(weeks, Math.floor(((width || 320) - SIDE) / STEP)));
  const pages = Math.ceil(weeks / fit);
  // Page 0 is the newest.
  const [turned, setPage] = React.useState(0);
  const page = Math.min(turned, pages - 1);
  // The oldest page is as full as the others, even if some weeks stand on both.
  const start = Math.max(0, weeks - (page + 1) * fit);
  const shown = all.slice(start, start + fit);
  const [day, setDay] = React.useState(end);
  const has = (d: string) => shown.some((w) => w.includes(d));
  const first = shown[0]?.[0] ?? end;
  const final =
    shown
      .at(-1)
      ?.filter((d) => d)
      .at(-1) ?? end;
  // There is always one day in the page that the keyboard comes to.
  const stop = has(day) ? day : final;
  const fmt = React.useMemo(() => {
    const f = (o: Intl.DateTimeFormatOptions) => {
      const d = new Intl.DateTimeFormat(locale, { ...o, timeZone: "UTC" });
      return (s: string) => d.format(time(s));
    };
    return {
      long: f({ weekday: "long", day: "numeric", month: "long", year: "numeric" }),
      month: f({ month: "short" }),
      week: f({ weekday: "short" }),
      span: f({ month: "short", year: "numeric" }),
    };
  }, [locale]);
  const say = (d: string) => {
    const n = days[d] ?? 0;
    return `${n ? `${n} ${unit[n === 1 ? 0 : 1]}` : `No ${unit[1]}`} on ${fmt.long(d)}`;
  };
  const run = React.useMemo(() => streaks(days, end), [days, end]);
  const go = (d: string) => {
    const oldest = all[0]?.[0] ?? end;
    const next = d < oldest ? oldest : d > end ? end : d;
    const week = all.findIndex((w) => w.includes(next));
    if (next !== day) feel("tick");
    setDay(next);
    setPage(Math.floor((weeks - 1 - week) / fit));
  };
  const pick = (d: string) => onPick?.(d, days[d] ?? 0);
  const looked = has(day) && day !== end ? day : null;

  const press = (e: GestureResponderEvent) => {
    const at = e.nativeEvent as unknown as {
      locationX?: number;
      locationY?: number;
      offsetX?: number;
      offsetY?: number;
      key?: string;
    };
    // A key in a browser has no place; the keys below answer it.
    if (at.key !== undefined) return;
    const px = at.locationX ?? at.offsetX;
    const py = at.locationY ?? at.offsetY;
    if (px === undefined || py === undefined) return;
    const wide = SIDE + shown.length * STEP - GAP;
    const col = Math.floor(((t.rtl ? wide - px : px) - SIDE) / STEP);
    const d = shown[col]?.[Math.floor(py / STEP)];
    if (!d) return;
    go(d);
    pick(d);
  };
  const keys = (e: { key: string; preventDefault: () => void }) => {
    const week = shown.find((w) => w.includes(stop));
    const way = t.rtl ? -1 : 1;
    const d = {
      ArrowLeft: dayAfter(stop, -7 * way),
      ArrowRight: dayAfter(stop, 7 * way),
      ArrowUp: dayAfter(stop, -1),
      ArrowDown: dayAfter(stop, 1),
      PageUp: dayAfter(stop, -7 * fit),
      PageDown: dayAfter(stop, 7 * fit),
      Home: shown[0]?.[week?.indexOf(stop) ?? 0] ?? first,
      End: final,
    }[e.key];
    if (d) go(d);
    else if ((e.key === "Enter" || e.key === " ") && onPick) pick(stop);
    else return;
    e.preventDefault();
  };
  const small = letters(t, { size: 12, ink: "mutedForeground", lead: 1.2 });
  const foot = letters(t, { size: t.size.fsSmall, ink: "mutedForeground", lead: 1.5 });

  return (
    <View
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={[{ width: "100%", minWidth: 0, gap: 12 }, style]}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <Text style={[letters(t, { role: "body", weight: "600" }), { flex: 1, minWidth: 0 }]}>
          {fmt.span(first)} to {fmt.span(final)}
        </Text>
        {pages > 1 && (
          <>
            <IconButton
              variant="outline"
              size="icon-sm"
              label="Earlier weeks"
              disabled={page >= pages - 1}
              onPress={() => setPage(page + 1)}
            >
              {t.rtl ? <IconChevronRight /> : <IconChevronLeft />}
            </IconButton>
            <IconButton
              variant="outline"
              size="icon-sm"
              label="Later weeks"
              disabled={!page}
              onPress={() => setPage(page - 1)}
            >
              {t.rtl ? <IconChevronLeft /> : <IconChevronRight />}
            </IconButton>
          </>
        )}
      </View>
      <View style={{ alignSelf: "flex-start", maxWidth: "100%" }}>
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          {...web({ "aria-hidden": true })}
          style={{ height: 20, marginStart: SIDE }}
        >
          {shown.map((w, i) => {
            const d = w[0];
            const before = shown[i - 1]?.[0];
            if (!d || (before ? before.slice(0, 7) === d.slice(0, 7) : d.slice(8) > "14"))
              return null;
            if (i > shown.length - 2) return null;
            return (
              <Text key={d} style={[small, { position: "absolute", top: 0, start: i * STEP }]}>
                {fmt.month(d)}
              </Text>
            );
          })}
        </View>
        <View {...web({ onKeyDown: keys })}>
          <Pressable
            accessible
            accessibilityRole="adjustable"
            accessibilityLabel={label}
            accessibilityValue={{ text: say(stop) }}
            accessibilityActions={[
              { name: "increment", label: "A day later" },
              { name: "decrement", label: "A day earlier" },
              { name: "nextWeek", label: "A week later" },
              { name: "previousWeek", label: "A week earlier" },
              ...(onPick ? [{ name: "activate", label: "Pick" }] : []),
            ]}
            onAccessibilityAction={(e) => {
              const name = e.nativeEvent.actionName;
              if (name === "activate") return pick(stop);
              const n = { increment: 1, decrement: -1, nextWeek: 7, previousWeek: -7 }[name];
              if (n) go(dayAfter(stop, n));
            }}
            onPress={press}
            {...web({
              tabIndex: 0,
              role: "group",
              "aria-label": `${label}. ${say(stop)}`,
              style: {
                outlineColor: t.colors.ring,
                outlineOffset: 2,
                cursor: onPick ? "pointer" : "default",
              },
            })}
          >
            {/* The press is on the whole grid: one square alone is too small for a finger. */}
            <View pointerEvents="none" style={{ flexDirection: "row", gap: GAP }}>
              <View style={{ width: SIDE - GAP, gap: GAP }}>
                {Array.from({ length: 7 }, (_, row) => (
                  <View key={row} style={{ height: CELL, justifyContent: "center" }}>
                    {row % 2 === 0 && (
                      <Text style={[small, { lineHeight: CELL }]}>
                        {fmt.week(dayAfter(first, row))}
                      </Text>
                    )}
                  </View>
                ))}
              </View>
              {shown.map((w, col) => (
                <View key={col} style={{ gap: GAP }}>
                  {w.map((d, row) =>
                    d ? (
                      <View key={row}>
                        <Square level={levelOf(days[d] ?? 0, steps)} delay={col * 11 + row * 7} />
                        {looked === d && (
                          <View
                            style={{
                              position: "absolute",
                              inset: -2,
                              borderWidth: 2,
                              borderRadius: 4,
                              borderColor: t.colors.foreground,
                            }}
                          />
                        )}
                      </View>
                    ) : (
                      <View key={row} style={{ width: CELL, height: CELL }} />
                    ),
                  )}
                </View>
              ))}
            </View>
          </Pressable>
        </View>
      </View>
      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          columnGap: 24,
          rowGap: 6,
        }}
      >
        <Text accessibilityLiveRegion="polite" style={[foot, { fontVariant: ["tabular-nums"] }]}>
          {looked
            ? say(looked)
            : `${run.now} ${run.now === 1 ? "day" : "days"} in a row, ${run.best} at best`}
        </Text>
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          {...web({ "aria-hidden": true })}
          style={{ flexDirection: "row", alignItems: "center", gap: 4 }}
        >
          <Text style={[foot, { marginEnd: 4 }]}>Less</Text>
          {[0, 1, 2, 3, 4].map((level) => (
            <Square key={level} level={level} delay={0} />
          ))}
          <Text style={[foot, { marginStart: 4 }]}>More</Text>
        </View>
      </View>
    </View>
  );
}
