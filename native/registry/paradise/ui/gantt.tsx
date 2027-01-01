import * as React from "react";
import { type StyleProp, Text, useWindowDimensions, View, type ViewStyle } from "react-native";
import { GestureDetector, ScrollView, usePanGesture } from "react-native-gesture-handler";
import Animated from "react-native-reanimated";
import { addDays, daysBetween, startOfDay, words } from "@/registry/paradise/lib/dates";
import { feel } from "@/registry/paradise/lib/feel";
import { type Colour, letters, moves, useTheme, web } from "@/registry/paradise/lib/theme";

export type Task = {
  id: string;
  name: string;
  start: Date;
  /** The last day it takes, so a task of one day ends where it starts. */
  end: Date;
  tone?: "primary" | "success" | "warning" | "info" | "destructive";
};
export type TaskMove = { id: string; start: Date; end: Date; days: number };
/** Ground, words and line of a bar. */
const TONE: Record<NonNullable<Task["tone"]>, [Colour, Colour, Colour | null]> = {
  primary: ["primary", "primaryForeground", null],
  success: ["successSoft", "success", "success"],
  warning: ["warningSoft", "warning", "warning"],
  info: ["infoSoft", "info", "info"],
  destructive: ["destructiveSoft", "destructive", "destructive"],
};
/** Days before the first task and after the last one. */
const AIR = 7;
const HEAD = 36;
const ROW = 44;

export function moveTask(task: Task, days: number): Task {
  return { ...task, start: addDays(task.start, days), end: addDays(task.end, days) };
}
/** The first and the last day shown. */
export function range(tasks: readonly Task[], today: Date) {
  const at = tasks.length
    ? tasks.flatMap((t) => [t.start.getTime(), t.end.getTime()])
    : [today.getTime()];
  return {
    from: startOfDay(addDays(new Date(Math.min(...at)), -AIR)),
    to: startOfDay(addDays(new Date(Math.max(...at)), AIR)),
  };
}
const short = (d: Date) => words(d, { day: "numeric", month: "short" });
const span = (t: Task) => `${short(t.start)} to ${short(t.end)} ${t.end.getFullYear()}`;

function Bar({
  task,
  left,
  width,
  disabled,
  onHold,
  onMove,
}: {
  task: Task;
  /** Where it stands, from the left. */
  left: number;
  width: number;
  disabled: boolean;
  onHold: (held: boolean) => void;
  onMove: (days: number) => void;
}) {
  const t = useTheme();
  const [by, setBy] = React.useState(0);
  const [held, setHeld] = React.useState(false);
  const dropped = React.useRef(false);
  // From right to left the days run the other way.
  const way = t.rtl ? -1 : 1;
  const days = (x: number) => Math.round(x / width) * way;
  const pan = usePanGesture({
    runOnJS: true,
    enabled: !disabled,
    activeOffsetX: [-8, 8],
    failOffsetY: [-12, 12],
    onActivate: () => {
      dropped.current = false;
      feel("press");
      setHeld(true);
      onHold(true);
    },
    onUpdate: (e) => {
      if (!dropped.current) setBy(days(e.translationX));
    },
    onDeactivate: (e) => {
      const moved = days(e.translationX);
      setHeld(false);
      onHold(false);
      setBy(0);
      if (!e.canceled && !dropped.current && moved) {
        feel("tick");
        onMove(moved);
      }
    },
  });
  const moved = moveTask(task, by);
  const length = Math.max(daysBetween(task.end, task.start) + 1, 1);
  const [back, ink, line] = TONE[task.tone ?? "primary"];
  const step = (n: number) => {
    if (disabled) return;
    feel("tick");
    onMove(n);
  };
  const keys = (e: { key: string; preventDefault: () => void }) => {
    if (e.key === "Escape" && held) {
      dropped.current = true;
      return setBy(0);
    }
    const n = { ArrowLeft: -way, ArrowRight: way, PageUp: -7, PageDown: 7 }[e.key];
    if (n === undefined || disabled) return;
    e.preventDefault();
    step(n);
  };
  return (
    <GestureDetector gesture={pan} touchAction="pan-y">
      <Animated.View
        style={[
          !held && moves(t, ["transform"], t.time.pop),
          {
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: length * width,
            // 44 points to touch, drawn a little smaller.
            paddingVertical: 6,
            transform: [{ translateX: left + by * width * way }],
          },
        ]}
      >
        <View
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel={`${task.name}, ${span(moved)}`}
          accessibilityState={{ disabled }}
          aria-disabled={disabled || undefined}
          accessibilityActions={
            disabled
              ? []
              : [
                  { name: "increment", label: "A day later" },
                  { name: "decrement", label: "A day earlier" },
                  { name: "weekOn", label: "A week later" },
                  { name: "weekBack", label: "A week earlier" },
                ]
          }
          onAccessibilityAction={(e) => {
            const n = { increment: 1, decrement: -1, weekOn: 7, weekBack: -7 }[
              e.nativeEvent.actionName
            ];
            if (n) step(n);
          }}
          {...web({ tabIndex: 0, onKeyDown: keys, "aria-roledescription": "task bar" })}
          style={[
            {
              flex: 1,
              justifyContent: "center",
              paddingHorizontal: 8,
              overflow: "hidden",
              borderRadius: t.radius.item,
              borderWidth: 1,
              borderColor: line ? t.colors[line] : t.ink.fillLine,
              backgroundColor: t.colors[back],
              boxShadow: held ? t.shadow.pop : undefined,
            },
            web({
              outlineColor: t.colors.ring,
              outlineOffset: 2,
              cursor: disabled ? "default" : held ? "grabbing" : "grab",
              userSelect: "none",
            }) as ViewStyle,
          ]}
        >
          <Text numberOfLines={1} style={letters(t, { size: t.size.fsSmall, weight: "600", ink })}>
            {by ? span(moved) : task.name}
          </Text>
        </View>
      </Animated.View>
    </GestureDetector>
  );
}

/**
 * Tasks over days. A bar is moved by dragging it, or in a browser with the arrows a day and with Page Up and Page Down a week.
 * The names stay while the days scroll.
 */
export function Gantt({
  tasks,
  onTasksChange,
  label,
  dayWidth = 32,
  today,
  disabled = false,
  style,
}: {
  tasks: readonly Task[];
  onTasksChange?: (tasks: Task[], move: TaskMove) => void;
  label: string;
  /** Points of one day. */
  dayWidth?: number;
  today?: Date;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const names = useWindowDimensions().width < 640 ? 112 : 176;
  const now = startOfDay(today ?? new Date());
  const wanted = range(tasks, now);
  // It only grows. A bar moved to the edge makes more room and does not pull the others along.
  const [kept, setKept] = React.useState(wanted);
  if (wanted.from < kept.from || wanted.to > kept.to)
    setKept({
      from: wanted.from < kept.from ? wanted.from : kept.from,
      to: wanted.to > kept.to ? wanted.to : kept.to,
    });
  const { from, to } = kept;
  const count = daysBetween(to, from) + 1;
  const total = count * dayWidth;
  /** The left edge of `n` days that start with day `i`. */
  const x = (i: number, n = 1) => (t.rtl ? total - (i + n) * dayWidth : i * dayWidth);
  const days = Array.from({ length: count }, (_, i) => addDays(from, i));
  const at = daysBetween(now, from);

  const box = React.useRef<React.ComponentRef<typeof ScrollView>>(null);
  const scrolled = React.useRef(0);
  const view = React.useRef(0);
  const first = React.useRef<Date | null>(null);
  const place = (to: number) => {
    scrolled.current = Math.max(0, to);
    box.current?.scrollTo({ x: scrolled.current, animated: false });
  };
  // On the first picture today is in sight; later, days that are added at the start push nothing out of place.
  const settle = () => {
    if (!view.current) return;
    if (!first.current) place(t.rtl ? x(at) - view.current + 3 * dayWidth : (at - 2) * dayWidth);
    else {
      const added = daysBetween(first.current, from) * dayWidth;
      if (added && !t.rtl) place(scrolled.current + added);
    }
    first.current = from;
  };
  React.useLayoutEffect(settle, [from.getTime(), to.getTime()]);

  const [held, setHeld] = React.useState(false);
  const [said, setSaid] = React.useState("");
  const move = (task: Task, by: number) => {
    const next = moveTask(task, by);
    setSaid(`${task.name}, ${span(next)}`);
    onTasksChange?.(
      tasks.map((o) => (o.id === task.id ? next : o)),
      { id: task.id, start: next.start, end: next.end, days: by },
    );
  };
  const nameBox: ViewStyle = {
    height: ROW,
    justifyContent: "center",
    paddingHorizontal: 12,
  };
  const ordered = t.rtl ? [...days].reverse() : days;

  return (
    <View
      style={[
        {
          width: "100%",
          minWidth: 0,
          overflow: "hidden",
          borderRadius: t.radius.field,
          borderWidth: 1,
          borderColor: t.colors.edge,
          backgroundColor: t.colors.card,
        },
        style,
      ]}
    >
      <View style={{ flexDirection: "row" }}>
        <View style={{ width: names, borderEndWidth: 1, borderColor: t.colors.border }}>
          <View style={{ height: HEAD, borderBottomWidth: 1, borderColor: t.colors.border }} />
          {tasks.map((task, i) => (
            <View
              key={task.id}
              style={[nameBox, i > 0 && { borderTopWidth: 1, borderColor: t.colors.border }]}
            >
              <Text
                numberOfLines={1}
                style={letters(t, { size: t.size.fsControl, ink: "cardForeground" })}
              >
                {task.name}
              </Text>
            </View>
          ))}
        </View>
        <ScrollView
          ref={box}
          horizontal
          bounces={false}
          overScrollMode="never"
          scrollEnabled={!held}
          scrollEventThrottle={16}
          onScroll={(e) => (scrolled.current = e.nativeEvent.contentOffset.x)}
          onLayout={(e) => {
            view.current = e.nativeEvent.layout.width;
            if (!first.current) settle();
          }}
          accessibilityLabel={label}
          {...web({ role: "region", "aria-label": label, tabIndex: 0 })}
          style={{ flex: 1, direction: "ltr" }}
        >
          <View style={{ width: total, direction: "ltr" }}>
            <View
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              {...web({ "aria-hidden": true })}
              style={{
                height: HEAD,
                flexDirection: "row",
                borderBottomWidth: 1,
                borderColor: t.colors.border,
              }}
            >
              {ordered.map((day, i) => {
                const today = day.getTime() === now.getTime();
                const words_ = letters(t, {
                  size: 11,
                  lead: 1.25,
                  ink: today ? "link" : "mutedForeground",
                  weight: today ? "800" : "400",
                });
                const month = (t.rtl ? i === ordered.length - 1 : i === 0) || day.getDate() === 1;
                return (
                  <View
                    key={day.getTime()}
                    style={{
                      width: dayWidth,
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor:
                        day.getDay() === 0 || day.getDay() === 6 ? t.colors.muted : "transparent",
                    }}
                  >
                    <Text numberOfLines={1} style={[words_, { height: 14 }]}>
                      {month ? words(day, { month: "short" }) : ""}
                    </Text>
                    <Text style={[words_, { fontVariant: ["tabular-nums"] }]}>{day.getDate()}</Text>
                  </View>
                );
              })}
            </View>
            {tasks.map((task, i) => (
              <View
                key={task.id}
                style={{
                  height: ROW,
                  borderTopWidth: i ? 1 : 0,
                  borderColor: t.colors.border,
                }}
              >
                {at >= 0 && at < count && (
                  <View
                    pointerEvents="none"
                    style={{
                      position: "absolute",
                      top: 0,
                      bottom: 0,
                      left: x(at) + dayWidth / 2 - 1,
                      width: 2,
                      backgroundColor: t.colors.link,
                    }}
                  />
                )}
                <Bar
                  task={task}
                  left={x(
                    daysBetween(task.start, from),
                    Math.max(daysBetween(task.end, task.start) + 1, 1),
                  )}
                  width={dayWidth}
                  disabled={disabled}
                  onHold={setHeld}
                  onMove={(by) => move(task, by)}
                />
              </View>
            ))}
          </View>
        </ScrollView>
      </View>
      <Text
        accessibilityLiveRegion="polite"
        {...web({ role: "status" })}
        style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", opacity: 0 }}
      >
        {said}
      </Text>
    </View>
  );
}
