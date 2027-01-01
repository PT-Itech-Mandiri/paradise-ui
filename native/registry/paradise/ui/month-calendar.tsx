import * as React from "react";
import { Platform, Pressable, type StyleProp, Text, View, type ViewStyle } from "react-native";
import {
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
import { useKept } from "@/registry/paradise/lib/children";
import { IconChevronLeft, IconChevronRight } from "@/registry/paradise/lib/icons";
import { MonthTurn } from "@/registry/paradise/lib/month-turn";
import { Press } from "@/registry/paradise/lib/press";
import { type Colour, letters, TOUCH, useTheme, web } from "@/registry/paradise/lib/theme";
import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/registry/paradise/ui/drawer";
import { IconButton } from "@/registry/paradise/ui/icon-button";

export { monthWeeks, moveDay, type WeekStart };
export type CalendarEvent = {
  id: string;
  title: string;
  date: Date;
  /** The last day, for one that takes more than a day. */
  end?: Date;
  tone?: "primary" | "success" | "warning" | "info" | "destructive";
};
const TONE: Record<NonNullable<CalendarEvent["tone"]>, [Colour, Colour]> = {
  primary: ["primary", "primaryForeground"],
  success: ["successSoft", "success"],
  warning: ["warningSoft", "warning"],
  info: ["infoSoft", "info"],
  destructive: ["destructiveSoft", "destructive"],
};
export function eventsOn(events: readonly CalendarEvent[], day: Date) {
  const at = day.getTime();
  return events.filter(
    (e) => startOfDay(e.date).getTime() <= at && startOfDay(e.end ?? e.date).getTime() >= at,
  );
}
/** From this width on a day has room for the names of its events. */
const ROOMY = 560;

/**
 * A month with what happens in it. In a browser the arrows go a day or a week, Home and End to the ends of the week, Page Up and
 * Page Down a month, with Shift a year. On a narrow screen a day shows how many events it has; a press opens them in a sheet.
 */
export function MonthCalendar({
  events = [],
  month,
  defaultMonth,
  onMonthChange,
  weekStart = "monday",
  max = 3,
  today,
  onDaySelect,
  onEventSelect,
  label = "Calendar",
  style,
}: {
  events?: readonly CalendarEvent[];
  month?: Date;
  defaultMonth?: Date;
  onMonthChange?: (month: Date) => void;
  weekStart?: WeekStart;
  /** Events shown in a day before the rest goes behind "+n". */
  max?: number;
  today?: Date;
  onDaySelect?: (day: Date) => void;
  onEventSelect?: (event: CalendarEvent) => void;
  label?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const now = startOfDay(today ?? new Date());
  const [shown, setShown] = useKept(month, startOfMonth(defaultMonth ?? now), onMonthChange);
  const [picked, setPicked] = React.useState(now);
  const [wide, setWide] = React.useState(0);
  const roomy = wide >= ROOMY;
  const [open, setOpen] = React.useState<Date | null>(null);
  // The day whose sheet is going away keeps its words until it has gone.
  const [list, setList] = React.useState<Date>(now);
  // The day that Tab comes to: the one last gone to, or the same number in the month that is shown now.
  const active = isSameMonth(picked, shown)
    ? picked
    : isSameMonth(now, shown)
      ? now
      : startOfMonth(shown);
  const cells = React.useRef(new Map<string, { focus?: () => void }>());
  const follow = React.useRef(false);
  React.useEffect(() => {
    if (!follow.current || Platform.OS !== "web") return;
    follow.current = false;
    cells.current.get(dayKey(active))?.focus?.();
  });
  const go = (by: number) => setShown(startOfMonth(addMonths(shown, by)));
  const weeks = monthWeeks(shown, weekStart);
  const title = words(shown, { month: "long", year: "numeric" });
  const openDay = (day: Date) => {
    setList(day);
    setOpen(day);
  };
  const keys = (e: { key: string; shiftKey?: boolean; preventDefault: () => void }) => {
    const back = t.rtl ? { ArrowLeft: "ArrowRight", ArrowRight: "ArrowLeft" } : {};
    const key = (back as Record<string, string>)[e.key] ?? e.key;
    const to = moveDay(active, key, weekStart, e.shiftKey);
    if (!to) return;
    e.preventDefault();
    follow.current = true;
    setPicked(to);
    if (!isSameMonth(to, shown)) setShown(startOfMonth(to));
  };

  const chip = (
    key: string,
    name: string,
    text: string,
    back: Colour | null,
    ink: Colour,
    onPress: () => void,
    centre = false,
  ) => (
    <Press
      key={key}
      accessibilityRole="button"
      accessibilityLabel={name}
      height={24}
      shifts={false}
      onPress={onPress}
      look={{ opacity: 0.7 }}
      style={{
        minHeight: 24,
        justifyContent: "center",
        paddingHorizontal: 6,
        borderRadius: t.radius.tag,
        backgroundColor: back ? t.colors[back] : "transparent",
      }}
    >
      <Text
        numberOfLines={1}
        style={[
          letters(t, { size: t.size.fsSmall, weight: "600", ink }),
          centre && { textAlign: "center" },
        ]}
      >
        {text}
      </Text>
    </Press>
  );
  const event = (e: CalendarEvent, close?: boolean) => {
    const [back, ink] = TONE[e.tone ?? "primary"];
    return chip(e.id, e.title, e.title, back, ink, () => {
      if (close) setOpen(null);
      onEventSelect?.(e);
    });
  };
  const rest = (day: Date, all: CalendarEvent[], text: string, boxed: boolean) =>
    chip(
      "rest",
      `All ${all.length} events on ${words(day, { day: "numeric", month: "long" })}`,
      text,
      boxed ? "tag" : null,
      "mutedForeground",
      () => openDay(day),
      boxed,
    );

  return (
    <View
      onLayout={(e) => setWide(e.nativeEvent.layout.width)}
      style={[{ width: "100%", minWidth: 0, gap: 8 }, style]}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
        }}
      >
        <IconButton label="Previous month" size="icon-sm" onPress={() => go(-1)}>
          {t.rtl ? (
            <IconChevronRight color={t.colors.foreground} />
          ) : (
            <IconChevronLeft color={t.colors.foreground} />
          )}
        </IconButton>
        <Text
          accessibilityRole="header"
          accessibilityLiveRegion="polite"
          style={letters(t, { size: t.size.fsControl, weight: t.letters.title, font: "heading" })}
        >
          {title}
        </Text>
        <IconButton label="Next month" size="icon-sm" onPress={() => go(1)}>
          {t.rtl ? (
            <IconChevronLeft color={t.colors.foreground} />
          ) : (
            <IconChevronRight color={t.colors.foreground} />
          )}
        </IconButton>
      </View>
      <MonthTurn on={monthNumber(shown)}>
        <View
          accessibilityLabel={`${label}, ${title}`}
          {...web({ role: "group" })}
          style={{
            overflow: "hidden",
            borderRadius: t.radius.field,
            borderWidth: 1,
            borderColor: t.colors.edge,
            backgroundColor: t.colors.card,
          }}
        >
          <View style={{ flexDirection: "row" }}>
            {weeks[0]!.map((day) => (
              <Text
                key={day.getDay()}
                accessibilityLabel={words(day, { weekday: "long" })}
                style={[
                  letters(t, { size: t.size.fsSmall, weight: "500", ink: "mutedForeground" }),
                  { flex: 1, textAlign: "center", paddingVertical: 6 },
                ]}
              >
                {words(day, { weekday: "short" }).slice(0, 2)}
              </Text>
            ))}
          </View>
          <View {...web({ onKeyDown: keys })}>
            {weeks.map((week) => (
              <View key={dayKey(week[0]!)} style={{ flexDirection: "row" }}>
                {week.map((day, i) => {
                  const all = eventsOn(events, day);
                  const key = dayKey(day);
                  const here = isSameDay(day, active);
                  const isToday = isSameDay(day, now);
                  const other = !isSameMonth(day, shown);
                  // One more line for "+n" costs the room of an event, so a day that is over by one shows all of them.
                  const fits = all.length <= max ? all.length : Math.max(0, max - 1);
                  return (
                    <View
                      key={key}
                      style={{
                        flex: 1,
                        minWidth: 0,
                        minHeight: roomy ? 96 : 64,
                        borderTopWidth: 1,
                        borderStartWidth: i ? 1 : 0,
                        borderColor: t.colors.border,
                        backgroundColor: other ? t.colors.muted : "transparent",
                      }}
                    >
                      {/* The day lies under its events, so each is reached by itself. */}
                      <Pressable
                        ref={(el) => {
                          if (el) cells.current.set(key, el as never);
                          else cells.current.delete(key);
                        }}
                        accessibilityRole="button"
                        accessibilityLabel={`${words(day, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}${isToday ? ", today" : ""}${all.length ? `, ${all.length} ${all.length === 1 ? "event" : "events"}` : ""}`}
                        {...web({
                          tabIndex: here ? 0 : -1,
                          "aria-current": isToday ? "date" : undefined,
                        })}
                        onPress={() => {
                          setPicked(day);
                          onDaySelect?.(day);
                        }}
                        style={({ pressed }) => [
                          {
                            position: "absolute",
                            inset: 0,
                            backgroundColor: pressed ? t.colors.accent : "transparent",
                          },
                          web({ outlineColor: t.colors.ring, outlineOffset: -2 }),
                        ]}
                      />
                      <View pointerEvents="box-none" style={{ gap: 2, padding: 4 }}>
                        <View
                          pointerEvents="none"
                          accessibilityElementsHidden
                          importantForAccessibility="no-hide-descendants"
                          style={{
                            alignSelf: "flex-end",
                            width: 24,
                            height: 24,
                            borderRadius: 12,
                            alignItems: "center",
                            justifyContent: "center",
                            backgroundColor: isToday ? t.colors.primary : "transparent",
                          }}
                        >
                          <Text
                            style={[
                              letters(t, {
                                size: t.size.fsSmall,
                                weight: isToday ? "700" : "400",
                                ink: isToday
                                  ? "primaryForeground"
                                  : other
                                    ? "mutedForeground"
                                    : "cardForeground",
                              }),
                              { fontVariant: ["tabular-nums"] },
                            ]}
                          >
                            {day.getDate()}
                          </Text>
                        </View>
                        {all.length > 0 &&
                          (roomy ? (
                            <>
                              {all.slice(0, fits).map((e) => event(e))}
                              {all.length > fits && rest(day, all, `+${all.length - fits}`, false)}
                            </>
                          ) : (
                            // A narrow day has no room for names: the number opens them.
                            rest(day, all, String(all.length), true)
                          ))}
                      </View>
                    </View>
                  );
                })}
              </View>
            ))}
          </View>
        </View>
      </MonthTurn>
      <Drawer open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>
              {words(list, { weekday: "long", day: "numeric", month: "long" })}
            </DrawerTitle>
          </DrawerHeader>
          <DrawerBody style={{ gap: 6, paddingBottom: 16 }}>
            {eventsOn(events, list).map((e) => {
              const [back, ink] = TONE[e.tone ?? "primary"];
              return (
                <Press
                  key={e.id}
                  accessibilityRole="button"
                  shifts={false}
                  onPress={() => {
                    setOpen(null);
                    onEventSelect?.(e);
                  }}
                  look={{ opacity: 0.7 }}
                  style={{
                    minHeight: TOUCH,
                    justifyContent: "center",
                    paddingHorizontal: 12,
                    borderRadius: t.radius.item,
                    backgroundColor: t.colors[back],
                  }}
                >
                  <Text style={letters(t, { size: t.size.fsControl, weight: "600", ink })}>
                    {e.title}
                  </Text>
                </Press>
              );
            })}
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </View>
  );
}
