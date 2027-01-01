import * as React from "react";
import { type StyleProp, Text, View, type ViewStyle } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { useKept } from "@/registry/paradise/lib/children";
import { feel } from "@/registry/paradise/lib/feel";
import { snap } from "@/registry/paradise/lib/spring";
import { letters, moves, TOUCH, useTheme, web } from "@/registry/paradise/lib/theme";

const KNOB = 20;
type Value = number | readonly number[];
/** One thumb, or two for a range when the value is a pair. */
export function Slider<V extends Value>({
  label,
  showValue = true,
  thumbLabels = ["Least", "Most"],
  value: given,
  defaultValue,
  onValueChange,
  onValueCommitted,
  min = 0,
  max = 100,
  step = 1,
  largeStep = 10,
  disabled = false,
  style,
}: {
  label: string;
  showValue?: boolean;
  thumbLabels?: readonly [string, string];
  value?: V;
  defaultValue?: V;
  onValueChange?: (value: V) => void;
  /** The finger let go. */
  onValueCommitted?: (value: V) => void;
  min?: number;
  max?: number;
  step?: number;
  largeStep?: number;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const [value, set] = useKept<Value>(given, defaultValue ?? min, (v) => onValueChange?.(v as V));
  const range = Array.isArray(value);
  const values = range ? (value as readonly number[]) : [value as number];
  const [wide, setWide] = React.useState(0);
  const [dragging, setDragging] = React.useState<number | null>(null);
  // The finger asks faster than the part draws.
  const now = React.useRef(values);
  React.useLayoutEffect(() => {
    now.current = values;
  });
  const held = React.useRef(0);
  const out = (list: readonly number[]) => (range ? list : list[0]!) as V;
  const move = (i: number, to: number) => {
    const next = [...now.current];
    next[i] = snap(to, min, max, step);
    // One thumb takes the other along, and they never change places.
    next.forEach((v, k) => {
      if (k < i) next[k] = Math.min(v, next[i]!);
      if (k > i) next[k] = Math.max(v, next[i]!);
    });
    if (next.every((v, k) => v === now.current[k])) return null;
    now.current = next;
    feel("tick");
    set(range ? next : next[0]!);
    return next;
  };
  const at = (x: number) => {
    const part = Math.max(0, Math.min(1, (x - KNOB / 2) / Math.max(1, wide - KNOB)));
    return min + (t.rtl ? 1 - part : part) * (max - min);
  };
  const grab = (x: number) => {
    const to = at(x);
    const [a, b] = now.current;
    held.current = b === undefined ? 0 : Math.abs(to - a!) < Math.abs(to - b) ? 0 : 1;
    // Both on one spot: the side of the finger says which.
    if (a === b) held.current = to < a! ? 0 : 1;
    setDragging(held.current);
    move(held.current, to);
  };
  const drag = (x: number) => move(held.current, at(x));
  const done = () => {
    setDragging(null);
    onValueCommitted?.(out(now.current));
  };
  const tap = (x: number) => {
    grab(x);
    done();
  };
  const pan = usePanGesture({
    enabled: !disabled,
    activeOffsetX: [-6, 6],
    failOffsetY: [-12, 12],
    onActivate: (e) => {
      "worklet";
      scheduleOnRN(grab, e.x);
    },
    onUpdate: (e) => {
      "worklet";
      scheduleOnRN(drag, e.x);
    },
    onDeactivate: () => {
      "worklet";
      scheduleOnRN(done);
    },
    onFinalize: (e) => {
      "worklet";
      const { x, translationX, translationY } = e as unknown as Record<string, number>;
      // It never became a drag and the finger stayed put: a tap on the track.
      if (e.canceled && Math.abs(translationX ?? 0) < 4 && Math.abs(translationY ?? 0) < 4)
        scheduleOnRN(tap, x!);
    },
  });
  const key = (i: number, e: { key: string; shiftKey?: boolean; preventDefault: () => void }) => {
    const by = e.shiftKey ? largeStep : step;
    const ahead = t.rtl ? -by : by;
    const v = now.current[i]!;
    const to = {
      ArrowUp: v + by,
      ArrowDown: v - by,
      ArrowRight: v + ahead,
      ArrowLeft: v - ahead,
      PageUp: v + largeStep,
      PageDown: v - largeStep,
      Home: min,
      End: max,
    }[e.key];
    if (to === undefined || disabled) return;
    e.preventDefault();
    const next = move(i, to);
    if (next) onValueCommitted?.(out(next));
  };
  const act = (i: number, by: number) => {
    if (disabled) return;
    const next = move(i, now.current[i]! + by);
    if (next) onValueCommitted?.(out(next));
  };
  const part = (v: number) => (max > min ? Math.max(0, Math.min(1, (v - min) / (max - min))) : 0);
  const knobH = t.style === "console" ? 26 : 20;
  // Where a thumb starts, from the side the app reads from. It stays inside the track.
  const place = (v: number) => part(v) * Math.max(0, wide - KNOB);
  const names = range ? thumbLabels : [label];
  const text = letters(t, { size: t.size.fsControl, weight: "600" });
  const from = range ? place(values[0]!) + KNOB / 2 : 0;
  const to = place(values.at(-1)!) + KNOB / 2;
  return (
    <View style={[{ alignSelf: "stretch", opacity: disabled ? 0.5 : 1 }, style]}>
      {showValue && (
        <View style={{ flexDirection: "row", gap: 12 }}>
          <Text accessible={false} importantForAccessibility="no" style={[text, { flex: 1 }]}>
            {label}
          </Text>
          <Text
            style={[
              letters(t, { size: t.size.fsControl, ink: "mutedForeground" }),
              { fontVariant: ["tabular-nums"] },
            ]}
          >
            {values.join(" – ")}
          </Text>
        </View>
      )}
      <GestureDetector gesture={pan} touchAction="pan-y">
        <View
          onLayout={(e) => setWide(e.nativeEvent.layout.width)}
          style={[
            { height: TOUCH, justifyContent: "center" },
            web({ userSelect: "none", cursor: "pointer" }),
          ]}
        >
          <View
            pointerEvents="none"
            style={{
              height: 6,
              borderRadius: t.radius.bar,
              backgroundColor: `${t.colors.foreground}2e`,
              boxShadow: t.shadow.well,
            }}
          >
            <View
              style={{
                position: "absolute",
                top: 0,
                bottom: 0,
                start: from,
                width: Math.max(0, to - from),
                borderRadius: t.radius.bar,
                backgroundColor: t.colors.primary,
              }}
            />
          </View>
          {values.map((v, i) => (
            <Animated.View
              key={names[i] ?? i}
              accessible
              accessibilityRole="adjustable"
              accessibilityLabel={names[i]}
              aria-valuemin={min}
              aria-valuemax={max}
              aria-valuenow={v}
              aria-disabled={disabled || undefined}
              accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
              onAccessibilityAction={(e) =>
                act(i, e.nativeEvent.actionName === "increment" ? step : -step)
              }
              {...web({
                role: "slider",
                tabIndex: disabled ? -1 : 0,
                onKeyDown: (e: Parameters<typeof key>[1]) => key(i, e),
              })}
              style={[
                moves(t, ["transform"]),
                web({ outlineColor: t.colors.ring, outlineOffset: 2 }),
                {
                  position: "absolute",
                  start: place(v),
                  top: (TOUCH - knobH) / 2,
                  width: KNOB,
                  height: knobH,
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: t.style === "console" ? 5 : t.radius.bar,
                  borderWidth: t.style === "console" ? 1 : 2,
                  borderColor: t.style === "console" ? "#857b6c" : t.colors.primary,
                  backgroundColor: t.ink.knob,
                  boxShadow: t.shadow.knob,
                  transform: [{ scale: dragging === i && !t.still ? 1.15 : 1 }],
                },
              ]}
            >
              {t.style === "console" && (
                <View style={{ width: 2, alignSelf: "stretch", backgroundColor: "#857b6c" }} />
              )}
            </Animated.View>
          ))}
        </View>
      </GestureDetector>
    </View>
  );
}
