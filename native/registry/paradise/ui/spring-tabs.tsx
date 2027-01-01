import * as React from "react";
import {
  type LayoutRectangle,
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from "react-native";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { dressed, useKept } from "@/registry/paradise/lib/children";
import { feel } from "@/registry/paradise/lib/feel";
import { housingOf, paintOf, roundOf } from "@/registry/paradise/lib/paint";
import { useRove } from "@/registry/paradise/lib/rove";
import { bounce } from "@/registry/paradise/lib/spring";
import { letters, useTheme, web } from "@/registry/paradise/lib/theme";

export type SpringTabOption = {
  value: string;
  label: string;
  icon?: React.ReactNode;
  badge?: string | number;
};
/** The end of the cap in front of the move is on a stiff spring, the one behind on a soft one: it stretches and catches up. */
const FRONT = { stiffness: 900, damping: 56 };
const BACK = { stiffness: 420, damping: 40 };
const END = 14;
const PAD = 4;

/** Tabs in a tray with one painted cap that is pulled from tab to tab. */
export function SpringTabs({
  label,
  options,
  value: given,
  defaultValue,
  onValueChange,
  tone = "navy",
  style,
}: {
  label: string;
  options: readonly SpringTabOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  tone?: "navy" | "red" | "teal" | "yellow";
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const { still } = t;
  const [value, set] = useKept(given, defaultValue ?? options[0]?.value ?? "", onValueChange);
  const list = React.useRef<React.ComponentRef<typeof View>>(null);
  useRove(list, false, t.rtl);
  const [boxes, setBoxes] = React.useState<Record<string, LayoutRectangle>>({});
  const [wide, setWide] = React.useState(0);
  const left = useSharedValue(0);
  const right = useSharedValue(0);
  const all = useSharedValue(0);
  const was = React.useRef<{ value: string; x: number; y: number } | null>(null);
  const box = boxes[value];
  React.useEffect(() => {
    all.set(wide);
  }, [wide, all]);
  React.useEffect(() => {
    if (!box) return;
    const before = was.current;
    // The first time, a new measure, or another row of a wrapped list: there at once, not across the words.
    const now = !before || before.y !== box.y || before.value === value;
    const onward = !!before && box.x > before.x;
    was.current = { value, x: box.x, y: box.y };
    left.set(bounce(box.x, onward ? BACK : FRONT, still || now));
    right.set(bounce(box.x + box.width, onward ? FRONT : BACK, still || now));
  }, [value, box, still, left, right]);
  // Held inside the tray, also when it is sent back half way with all its speed.
  const cap = useAnimatedStyle(() => {
    const room = all.get() || Number.POSITIVE_INFINITY;
    const l = Math.max(PAD, Math.min(left.get(), room - PAD - END * 2));
    const r = Math.max(l + END * 2, Math.min(right.get(), room - PAD));
    return { width: r - l, transform: [{ translateX: l }] };
  });
  const housing = housingOf(t);
  const paint = paintOf(t, tone);
  const round = roundOf(t, 1, 3, 11);
  return (
    <View
      ref={list}
      accessibilityRole="tablist"
      accessibilityLabel={label}
      onLayout={(e) => setWide(e.nativeEvent.layout.width)}
      style={[
        {
          alignSelf: "flex-start",
          maxWidth: "100%",
          flexDirection: "row",
          flexWrap: "wrap",
          alignItems: "center",
          gap: 4,
          padding: PAD,
          paddingBottom: 7,
          borderRadius: roundOf(t, 1.3, 4, 16),
          backgroundColor: housing.tray,
          boxShadow:
            t.mode === "dark"
              ? "inset 0px 2px 3px 0px rgba(0, 0, 0, 0.6)"
              : "inset 0px 2px 3px 0px rgba(0, 0, 0, 0.2)",
        },
        style,
      ]}
    >
      {/* Measured from the left, whichever way the words run. */}
      <View
        pointerEvents="none"
        aria-hidden
        style={[StyleSheet.absoluteFill, { direction: "ltr" }]}
      >
        {box && (
          <Animated.View
            style={[
              {
                position: "absolute",
                left: 0,
                top: box.y,
                height: box.height,
                borderRadius: round,
                backgroundColor: paint.cap,
                boxShadow: `inset 0px 1px 0px 0px ${paint.rim}, 0px 3px 0px 0px ${paint.wall}`,
              },
              cap,
            ]}
          />
        )}
      </View>
      {options.map((o) => {
        const active = o.value === value;
        const ink = active ? paint.on : t.colors.foreground;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="tab"
            accessibilityLabel={o.badge === undefined ? o.label : `${o.label}, ${o.badge}`}
            accessibilityState={{ selected: active }}
            aria-selected={active}
            {...web({ dataSet: { rove: "" } })}
            hitSlop={4}
            onLayout={(e) => {
              const next = e.nativeEvent.layout;
              setBoxes((all) => ({ ...all, [o.value]: next }));
            }}
            onPress={() => {
              if (active) return;
              feel("tick");
              set(o.value);
            }}
            style={({ pressed }) => [
              {
                minHeight: 44,
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                paddingHorizontal: 14,
                paddingVertical: 6,
                borderRadius: round,
                opacity: active || pressed ? 1 : 0.8,
              },
              web({ outlineColor: t.colors.ring, outlineOffset: 1 }),
              pressed && !t.still && { transform: [{ translateY: 1 }] },
            ]}
          >
            {o.icon && dressed(o.icon, { color: ink, size: 16, text: letters(t) })}
            <Text style={[letters(t, { size: 14, weight: "800" }), { color: ink }]}>{o.label}</Text>
            {o.badge !== undefined && (
              <View
                style={{
                  paddingHorizontal: 6,
                  paddingVertical: 2,
                  borderRadius: 999,
                  backgroundColor: !active
                    ? housing.body
                    : tone === "yellow"
                      ? paint.dim
                      : paint.wall,
                }}
              >
                <Text
                  style={[
                    letters(t, { size: 11, weight: "800", lead: 1.1 }),
                    { color: ink, fontVariant: ["tabular-nums"] },
                  ]}
                >
                  {o.badge}
                </Text>
              </View>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}
