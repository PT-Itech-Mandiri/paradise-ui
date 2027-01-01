import * as React from "react";
import { type StyleProp, Text, View, type ViewStyle } from "react-native";
import {
  GestureDetector,
  useCompetingGestures,
  usePanGesture,
  useTapGesture,
} from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { useKept } from "@/registry/paradise/lib/children";
import { feel } from "@/registry/paradise/lib/feel";
import { capOf, DEEP, housingOf, paintOf, roundOf, type Tone } from "@/registry/paradise/lib/paint";
import { bounce, snap, SPRINGS } from "@/registry/paradise/lib/spring";
import { letters, moves, useTheme, web } from "@/registry/paradise/lib/theme";

const KNOB = 40;
const HEIGHT = 56;

/** A slider with a loose cap: it leans against its way, and the number hangs on it in a sign that swings behind. */
export function BubbleSlider({
  label,
  value: given,
  defaultValue = 40,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  tone = "red",
  format = String,
  disabled = false,
  style,
}: {
  label: string;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  tone?: Tone;
  format?: (value: number) => string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const { still } = t;
  const sign = t.rtl ? -1 : 1;
  const [value, keep] = useKept(given, defaultValue, onValueChange);
  const share = Math.max(0, Math.min(1, (value - min) / (max - min || 1)));
  const [wide, setWide] = React.useState(0);
  const [open, setOpen] = React.useState(false);
  const way = Math.max(1, wide - KNOB);
  const at = useSharedValue(share);
  const lean = useSharedValue(0);
  const swing = useSharedValue(0);
  const sunk = useSharedValue(0);
  const now = React.useRef(value);
  React.useEffect(() => {
    now.current = value;
    at.set(bounce(share, SPRINGS.follow, still));
  }, [value, share, still, at]);

  const set = (next: number) => {
    const to = snap(next, min, max, step);
    if (to === now.current) return;
    now.current = to;
    feel(to === min || to === max ? "stop" : "tick");
    keep(to);
  };
  const toward = (x: number) => {
    const from = (t.rtl ? wide - x : x) - KNOB / 2;
    set(min + (Math.max(0, Math.min(way, from)) / way) * (max - min));
  };
  const hold = () => {
    setOpen(true);
    sunk.set(bounce(1, SPRINGS.press, still));
    feel("down");
  };
  const release = () => {
    setOpen(false);
    sunk.set(bounce(0, SPRINGS.pop, still));
    lean.set(bounce(0, SPRINGS.follow, still));
    swing.set(bounce(0, SPRINGS.roll, still));
    feel("up");
  };
  const pan = usePanGesture({
    enabled: !disabled,
    runOnJS: true,
    activeOffsetX: [-4, 4],
    failOffsetY: [-12, 12],
    onActivate: (e) => {
      hold();
      toward(e.x);
    },
    onUpdate: (e) => {
      toward(e.x);
      if (still) return;
      const speed = (e.velocityX * sign) / 1000;
      lean.set(bounce(Math.max(-7, Math.min(7, speed * 8)), SPRINGS.follow, still));
      swing.set(bounce(Math.max(-1, Math.min(1, -speed)), SPRINGS.roll, still));
    },
    onDeactivate: release,
  });
  const tap = useTapGesture({
    enabled: !disabled,
    runOnJS: true,
    onDeactivate: (e) => {
      if (!e.canceled) toward(e.x);
    },
  });
  const gesture = useCompetingGestures(pan, tap);

  const housing = housingOf(t);
  const paint = paintOf(t, tone);
  const cream = paintOf(t, "cream");
  const rail = useAnimatedStyle(() => ({
    transform: [{ translateX: Math.max(-0.01, Math.min(1.01, at.get())) * way * sign }],
  }));
  const fill = useAnimatedStyle(() => ({
    width: Math.max(0, Math.min(1, at.get())) * way + KNOB / 2 - 3,
  }));
  const knob = useAnimatedStyle(() => ({
    transform: [{ translateY: sunk.get() * 4 }, { rotate: `${(lean.get() * sign).toFixed(2)}deg` }],
  }));
  const hung = useAnimatedStyle(() => ({
    transform: [{ rotate: `${(swing.get() * 20 * sign).toFixed(2)}deg` }],
  }));
  const by = (n: number) => {
    if (!disabled) set(now.current + n * step);
  };
  const round = roundOf(t, 1.1, 4, 13);
  return (
    <GestureDetector gesture={gesture} touchAction="pan-y">
      <View
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        accessibilityValue={{ min, max, now: value, text: format(value) }}
        aria-disabled={disabled || undefined}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(e) => by(e.nativeEvent.actionName === "increment" ? 1 : -1)}
        onLayout={(e) => setWide(e.nativeEvent.layout.width)}
        {...web({
          role: "slider",
          tabIndex: disabled ? -1 : 0,
          onFocus: () => setOpen(true),
          onBlur: () => setOpen(false),
          onKeyDown: (e: { key: string; preventDefault: () => void }) => {
            const page = Math.max(1, Math.round((max - min) / step / 10));
            const to: Record<string, number> = {
              ArrowRight: sign,
              ArrowLeft: -sign,
              ArrowUp: 1,
              ArrowDown: -1,
              PageUp: page,
              PageDown: -page,
              Home: -(max - min) / step,
              End: (max - min) / step,
            };
            const n = to[e.key];
            if (n === undefined) return;
            e.preventDefault();
            by(n);
          },
        })}
        style={[
          { width: "100%", height: HEIGHT, opacity: disabled ? 0.5 : 1 },
          web({ outlineColor: t.colors.ring, userSelect: "none", cursor: "grab" }),
          style,
        ]}
      >
        {/* The slot, and the paint on its floor as far as the knob has come. */}
        <View
          style={{
            position: "absolute",
            start: 0,
            end: 0,
            top: (HEIGHT - 16) / 2,
            height: 16,
            borderRadius: 8,
            overflow: "hidden",
            backgroundColor: housing.slot,
            boxShadow: DEEP,
          }}
        >
          <Animated.View
            style={[
              {
                position: "absolute",
                start: 3,
                top: 3,
                bottom: 3,
                borderRadius: 5,
                backgroundColor: paint.cap,
                boxShadow: `inset 0px -2px 0px 0px ${paint.wall}`,
              },
              fill,
            ]}
          />
        </View>
        <Animated.View
          pointerEvents="none"
          style={[{ position: "absolute", start: 0, top: 0, bottom: 0, width: KNOB }, rail]}
        >
          <Animated.View
            style={[
              {
                position: "absolute",
                top: HEIGHT / 2 - 21,
                width: KNOB,
                height: 38,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 4,
                borderRadius: round,
                transformOrigin: "bottom",
                ...capOf(cream, 6),
              },
              knob,
            ]}
          >
            {[0, 1, 2].map((i) => (
              <View
                key={i}
                style={{ width: 3, height: 16, borderRadius: 2, backgroundColor: cream.wall }}
              />
            ))}
          </Animated.View>
          <View
            style={{
              position: "absolute",
              bottom: HEIGHT - 8,
              start: -30,
              width: KNOB + 60,
              alignItems: "center",
            }}
          >
            <Animated.View
              style={[
                moves(t, ["opacity", "transform"]),
                { opacity: open ? 1 : 0, transform: [{ scale: open || still ? 1 : 0.6 }] },
              ]}
            >
              <Animated.View style={[{ alignItems: "center", transformOrigin: "50% 160%" }, hung]}>
                <View
                  style={{
                    paddingHorizontal: 10,
                    paddingVertical: 4,
                    borderRadius: roundOf(t, 1, 3, 8),
                    backgroundColor: t.colors.foreground,
                  }}
                >
                  <Text
                    numberOfLines={1}
                    maxFontSizeMultiplier={1.4}
                    style={[
                      letters(t, { size: 14, weight: "800", ink: "background" }),
                      { fontVariant: ["tabular-nums"] },
                    ]}
                  >
                    {format(value)}
                  </Text>
                </View>
                <View
                  style={{
                    marginTop: -5,
                    width: 10,
                    height: 10,
                    borderRadius: 2,
                    backgroundColor: t.colors.foreground,
                    transform: [{ rotate: "45deg" }],
                  }}
                />
              </Animated.View>
            </Animated.View>
          </View>
        </Animated.View>
      </View>
    </GestureDetector>
  );
}
