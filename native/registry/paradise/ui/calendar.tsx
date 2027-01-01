import * as React from "react";
import { Platform, Text, View, type ViewStyle, type StyleProp } from "react-native";
import {
  addDays,
  addMonths,
  dayKey,
  isSameDay,
  isSameMonth,
  monthNumber,
  monthWeeks,
  moveDay,
  startOfDay,
  startOfMonth,
  type WeekStart,
  words,
} from "@/registry/paradise/lib/dates";
import { feel } from "@/registry/paradise/lib/feel";
import { IconChevronLeft, IconChevronRight } from "@/registry/paradise/lib/icons";
import { MonthTurn } from "@/registry/paradise/lib/month-turn";
import { Press } from "@/registry/paradise/lib/press";
import { letters, TOUCH, useTheme, web } from "@/registry/paradise/lib/theme";
import { IconButton } from "@/registry/paradise/ui/icon-button";

export type DateRange = { from: Date | undefined; to?: Date };
/** Which days are meant: one, several, a part of the calendar, days of the week (0 is Sunday) or your own test. */
export type Matcher =
  | boolean
  | Date
  | readonly Date[]
  | ((day: Date) => boolean)
  | { dayOfWeek: number | readonly number[] }
  | { before: Date; after?: Date }
  | { after: Date; before?: Date }
  | { from: Date; to: Date };

export function matches(day: Date, matcher: Matcher | readonly Matcher[] | undefined): boolean {
  if (matcher === undefined) return false;
  if (typeof matcher === "boolean") return matcher;
  if (typeof matcher === "function") return matcher(day);
  if (matcher instanceof Date) return isSameDay(day, matcher);
  if (Array.isArray(matcher)) return matcher.some((m) => matches(day, m as Matcher));
  const m = matcher as {
    dayOfWeek?: number | number[];
    before?: Date;
    after?: Date;
    from?: Date;
    to?: Date;
  };
  const at = startOfDay(day).getTime();
  const of = (d: Date) => startOfDay(d).getTime();
  if (m.dayOfWeek !== undefined) return [m.dayOfWeek].flat().includes(day.getDay());
  if (m.from && m.to) return at >= of(m.from) && at <= of(m.to);
  const early = m.before ? at < of(m.before) : undefined;
  const late = m.after ? at > of(m.after) : undefined;
  if (early === undefined) return late ?? false;
  if (late === undefined) return early;
  // Both: between them, or outside them when they are the other way round.
  return of(m.after!) < of(m.before!) ? early && late : early || late;
}
/** What a press on a day makes of a range: it opens one, moves an end, or empties it. */
export function addToRange(
  day: Date,
  range: DateRange | undefined,
  required = false,
): DateRange | undefined {
  const { from, to } = range ?? { from: undefined };
  if (!from) return { from: day, to: day };
  if (!to) return day < from ? { from: day, to: from } : { from, to: day };
  const first = isSameDay(from, day);
  const last = isSameDay(to, day);
  if (first && last) return required ? range : undefined;
  if (first) return { from, to: day };
  if (last) return { from: day, to: day };
  return day < from ? { from: day, to } : { from, to: day };
}

type Common = {
  month?: Date;
  defaultMonth?: Date;
  onMonthChange?: (month: Date) => void;
  today?: Date;
  /** Days that cannot be chosen. */
  disabled?: Matcher | readonly Matcher[];
  showOutsideDays?: boolean;
  /** 0 for Sunday, 1 for Monday. */
  weekStartsOn?: 0 | 1;
  numberOfMonths?: number;
  /** In a browser the keyboard starts on the chosen day. */
  autoFocus?: boolean;
  /** The chosen day cannot be taken back. */
  required?: boolean;
  style?: StyleProp<ViewStyle>;
};
export type CalendarProps = Common &
  (
    | { mode?: "single"; selected?: Date; onSelect?: (date: Date | undefined) => void }
    | { mode: "multiple"; selected?: Date[]; onSelect?: (dates: Date[] | undefined) => void }
    | { mode: "range"; selected?: DateRange; onSelect?: (range: DateRange | undefined) => void }
  );

/** Days as a grid: arrows go a day, Page Up and Page Down a month. `mode` is single, multiple or range. */
export function Calendar(props: CalendarProps) {
  const {
    month,
    defaultMonth,
    onMonthChange,
    today,
    disabled,
    showOutsideDays = true,
    weekStartsOn = 1,
    numberOfMonths = 1,
    autoFocus,
    required,
    style,
  } = props;
  const t = useTheme();
  const weekStart: WeekStart = weekStartsOn === 0 ? "sunday" : "monday";
  const now = startOfDay(today ?? new Date());
  const picked: Date[] =
    props.mode === "range"
      ? [props.selected?.from, props.selected?.to].filter((d): d is Date => !!d)
      : props.mode === "multiple"
        ? (props.selected ?? [])
        : props.selected
          ? [props.selected]
          : [];
  const range = props.mode === "range" ? props.selected : undefined;
  const [own, setOwn] = React.useState(() => startOfMonth(defaultMonth ?? picked[0] ?? now));
  const shown = startOfMonth(month ?? own);
  const show = (to: Date) => {
    if (isSameMonth(to, shown)) return;
    if (!month) setOwn(startOfMonth(to));
    onMonthChange?.(startOfMonth(to));
  };
  const months = Array.from({ length: numberOfMonths }, (_, i) => addMonths(shown, i));
  const inSight = (d: Date) => months.some((m) => isSameMonth(m, d));

  const [at, setAt] = React.useState<Date | null>(null);
  // The day that Tab comes to: the one last gone to, the chosen one, today, or the first.
  const active =
    (at && inSight(at) && at) ||
    picked.find((d) => inSight(d) && !matches(d, disabled)) ||
    (inSight(now) ? now : shown);
  const cells = React.useRef(new Map<string, { focus?: () => void }>());
  const follow = React.useRef(!!autoFocus);
  React.useEffect(() => {
    if (!follow.current || Platform.OS !== "web") return;
    follow.current = false;
    cells.current.get(dayKey(active))?.focus?.();
  });

  const choose = (day: Date) => {
    feel("tick");
    setAt(day);
    show(day);
    const chosen = picked.some((d) => isSameDay(d, day));
    if (props.mode === "range") props.onSelect?.(addToRange(day, props.selected, required));
    else if (props.mode === "multiple") {
      const next = chosen ? picked.filter((d) => !isSameDay(d, day)) : [...picked, day];
      if (!next.length && required) return;
      props.onSelect?.(next.length ? next : undefined);
    } else props.onSelect?.(chosen && !required ? undefined : day);
  };
  const keys = (e: { key: string; shiftKey?: boolean; preventDefault: () => void }) => {
    const back = t.rtl ? { ArrowLeft: "ArrowRight", ArrowRight: "ArrowLeft" } : {};
    const key = (back as Record<string, string>)[e.key] ?? e.key;
    let to = moveDay(active, key, weekStart, e.shiftKey);
    if (!to) return;
    e.preventDefault();
    // A day that cannot be chosen is passed over, the same way.
    const step = to < active ? -1 : 1;
    for (let i = 0; i < 31 && matches(to, disabled); i++) to = addDays(to, step);
    if (matches(to, disabled)) return;
    follow.current = true;
    setAt(to);
    if (!inSight(to)) show(to);
  };

  const label = (day: Date, chosen: boolean) =>
    `${isSameDay(day, now) ? "Today, " : ""}${words(day, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}${chosen ? ", selected" : ""}`;

  const cell = (day: Date, m: Date) => {
    const outside = !isSameMonth(day, m);
    const key = dayKey(day);
    if (outside && !showOutsideDays)
      return <View key={key} style={{ width: TOUCH, height: TOUCH }} />;
    const off = matches(day, disabled);
    const first = !!range?.from && isSameDay(day, range.from);
    const end = !!range?.to && isSameDay(day, range.to);
    const middle = !!range?.from && !!range.to && day > range.from && day < range.to && !end;
    const chosen = range ? first || end || middle : picked.some((d) => isSameDay(d, day));
    const solid = chosen && !middle;
    const isToday = isSameDay(day, now);
    const band = range?.from && range.to && !isSameDay(range.from, range.to);
    return (
      <View
        key={key}
        style={[
          { width: TOUCH, height: TOUCH },
          band && (middle || first || end) && { backgroundColor: t.colors.accent },
          band &&
            first && {
              borderTopStartRadius: t.radius.control,
              borderBottomStartRadius: t.radius.control,
            },
          band &&
            end && {
              borderTopEndRadius: t.radius.control,
              borderBottomEndRadius: t.radius.control,
            },
        ]}
      >
        <Press
          {...({
            ref: (el: { focus?: () => void } | null) => {
              if (el) cells.current.set(key, el);
              else cells.current.delete(key);
            },
          } as object)}
          accessibilityRole="button"
          accessibilityLabel={label(day, chosen)}
          accessibilityState={{ selected: chosen, disabled: off }}
          aria-selected={chosen}
          disabled={off}
          shifts={false}
          {...web({
            tabIndex: isSameDay(day, active) ? 0 : -1,
            "aria-current": isToday ? "date" : undefined,
          })}
          onPress={() => choose(day)}
          look={{ backgroundColor: solid ? t.colors.primaryHover : t.colors.accent }}
          style={{
            width: TOUCH,
            height: TOUCH,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: middle ? 0 : t.radius.control,
            backgroundColor: solid ? t.colors.primary : "transparent",
          }}
        >
          <Text
            style={[
              letters(t, {
                size: t.size.fsControl,
                weight: isToday ? "800" : solid ? "700" : "400",
                ink: solid
                  ? "primaryForeground"
                  : off || (outside && !middle)
                    ? "mutedForeground"
                    : isToday
                      ? "link"
                      : "foreground",
              }),
              { fontVariant: ["tabular-nums"] },
              isToday && { textDecorationLine: "underline" },
              off && { textDecorationLine: "line-through" },
            ]}
          >
            {day.getDate()}
          </Text>
        </Press>
      </View>
    );
  };

  const arrow = (by: number, name: string, at: "start" | "end") => {
    const Icon = (at === "start") !== t.rtl ? IconChevronLeft : IconChevronRight;
    return (
      <View
        style={{
          position: "absolute",
          top: 0,
          zIndex: 1,
          ...(at === "start" ? { start: 0 } : { end: 0 }),
        }}
      >
        <IconButton label={name} size="icon-sm" onPress={() => show(addMonths(shown, by))}>
          <Icon color={t.colors.mutedForeground} size={18} />
        </IconButton>
      </View>
    );
  };

  return (
    <View
      style={[{ alignSelf: "flex-start", flexDirection: "row", flexWrap: "wrap", gap: 20 }, style]}
    >
      {arrow(-1, "Previous month", "start")}
      {months.map((m, i) => {
        const weeks = monthWeeks(m, weekStart);
        const title = words(m, { month: "long", year: "numeric" });
        return (
          <MonthTurn key={i} on={monthNumber(m)} style={{ width: TOUCH * 7, gap: 2 }}>
            <View
              style={{
                minHeight: Math.max(TOUCH, t.size.hSm),
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text
                accessibilityRole="header"
                accessibilityLiveRegion="polite"
                style={letters(t, {
                  size: t.size.fsControl,
                  weight: t.letters.title,
                  font: "heading",
                })}
              >
                {title}
              </Text>
            </View>
            <View style={{ flexDirection: "row" }}>
              {weeks[0]!.map((d) => (
                <Text
                  key={d.getDay()}
                  accessibilityLabel={words(d, { weekday: "long" })}
                  style={[
                    letters(t, { size: t.size.fsSmall, weight: "500", ink: "mutedForeground" }),
                    { width: TOUCH, textAlign: "center", paddingVertical: 4 },
                  ]}
                >
                  {words(d, { weekday: "short" }).slice(0, 2)}
                </Text>
              ))}
            </View>
            <View accessibilityLabel={title} {...web({ role: "group", onKeyDown: keys })}>
              {weeks.map((week) => (
                <View key={dayKey(week[0]!)} style={{ flexDirection: "row", marginBottom: 2 }}>
                  {week.map((day) => cell(day, m))}
                </View>
              ))}
            </View>
          </MonthTurn>
        );
      })}
      {arrow(1, "Next month", "end")}
    </View>
  );
}
