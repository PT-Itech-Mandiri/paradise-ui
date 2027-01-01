import * as React from "react";
import { type StyleProp, Text, View, type ViewStyle } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { useKept } from "@/registry/paradise/lib/children";
import { feel } from "@/registry/paradise/lib/feel";
import { adjustable, clamp, focusRing } from "@/registry/paradise/lib/machine";
import {
  DEEP,
  groundOf,
  housingOf,
  paintOf,
  roundOf,
  type Tone,
} from "@/registry/paradise/lib/paint";
import { bounce } from "@/registry/paradise/lib/spring";
import { letters, useTheme, web } from "@/registry/paradise/lib/theme";

const FALL = { stiffness: 520, damping: 40 };
const HELD = { stiffness: 1300, damping: 62 };
/** Half the way of the grip, and of the arm where it comes out of the slot: it turns on an axle below the plate. */
const REACH = 66;
const ROOT = 40;
const HIGH = 212;
/** From -1 to 1 for where the lever is, and what an arm on an axle makes of it: least lift at the ends. */
const swung = (x: number) => {
  "worklet";
  const m = x * 2 - 1;
  return { m, lift: Math.sqrt(Math.max(0, 1 - (m * 0.72) ** 2)) };
};

/**
 * A lever in a gate, for a few steps that go up: speed, priority, how much of something. The arm turns on an axle under the
 * plate, so the grip goes further than the arm and stands nearest in the middle. It falls into the notch it is nearest to.
 */
export function ThrottleLever<Value extends string>({
  label,
  options,
  value: given,
  defaultValue,
  onValueChange,
  tone = "red",
  disabled = false,
  style,
}: {
  label: string;
  /** From the lowest to the highest. */
  options: readonly { value: Value; label: string }[];
  value?: Value;
  defaultValue?: Value;
  onValueChange?: (value: Value) => void;
  tone?: Tone;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const { still } = t;
  const [value, keep] = useKept(given, defaultValue ?? (options[0]?.value as Value), onValueChange);
  const last = options.length - 1;
  const index = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );
  /** 0 at the bottom, 1 at the top. */
  const share = last ? index / last : 0;
  const x = useSharedValue(share);
  const held = React.useRef(false);
  const now = React.useRef(index);
  React.useEffect(() => {
    now.current = index;
    if (!held.current) x.set(bounce(share, FALL, still));
  }, [index, share, still, x]);
  const go = (i: number) => {
    const n = clamp(i, 0, last);
    const o = options[n];
    if (!o || n === now.current) return;
    now.current = n;
    feel(n === 0 || n === last ? "stop" : "tick");
    keep(o.value);
  };
  const from = React.useRef(0);
  const pan = usePanGesture({
    runOnJS: true,
    enabled: !disabled,
    minDistance: 0,
    onBegin: (e) => {
      // Taken by the grip it follows from there. Touched anywhere else on the plate it comes over.
      const here = last ? now.current / last : 0;
      const touched = clamp(0.5 - (e.y - HIGH / 2) / (REACH * 2), 0, 1);
      from.current = Math.abs(touched - here) < 26 / (HIGH / 2) ? here : touched;
    },
    onActivate: () => {
      held.current = true;
      go(Math.round(from.current * last));
    },
    onUpdate: (e) => {
      const raw = clamp(from.current - e.translationY / (REACH * 2), 0, 1);
      const n = Math.round(raw * last);
      go(n);
      // The notch holds it: it follows the finger only a third of the way until it jumps to the next.
      x.set(bounce(last ? n / last + (raw - n / last) * 0.45 : 0, HELD, still));
    },
    onDeactivate: (e) => {
      if (!e.canceled && Math.abs(e.velocityY) > 900 && Math.abs(e.translationY) > 8)
        go(e.velocityY < 0 ? last : 0);
    },
    onFinalize: () => {
      held.current = false;
      x.set(bounce(last ? now.current / last : 0, FALL, still));
    },
  });
  const housing = housingOf(t);
  const paint = paintOf(t, tone);
  const grip = useAnimatedStyle(() => {
    const { m, lift } = swung(x.get());
    return { transform: [{ translateY: -m * REACH - lift * 5 }, { scale: 0.95 + lift * 0.05 }] };
  });
  const shadow = useAnimatedStyle(() => {
    const { m, lift } = swung(x.get());
    return { transform: [{ translateY: -m * REACH + lift * 7 }] };
  });
  const arm = useAnimatedStyle(() => {
    const { m, lift } = swung(x.get());
    const [far, near] = [-m * REACH, -m * ROOT];
    return { transform: [{ translateY: near }, { scaleY: (far - lift * 5 - near) / 40 }] };
  });
  const round = roundOf(t, 1, 5, 12);
  return (
    <View style={[{ alignSelf: "flex-start", gap: 10, opacity: disabled ? 0.5 : 1 }, style]}>
      <Text aria-hidden style={letters(t, { size: 14, weight: "700" })}>
        {label}
      </Text>
      <GestureDetector gesture={pan} touchAction="none">
        <View
          {...adjustable({
            label,
            value: index,
            min: 0,
            max: last,
            page: last,
            text: options[index]?.label,
            disabled,
            set: go,
          })}
          style={[
            { ...housing.plate, width: 160, height: HIGH, borderRadius: roundOf(t, 1.2, 4, 14) },
            focusRing(t),
            web({ userSelect: "none", cursor: "grab" }),
          ]}
        >
          {/* The gate, with a tooth for every step */}
          <View
            style={{
              position: "absolute",
              top: 30,
              bottom: 30,
              start: 35,
              width: 14,
              borderRadius: 7,
              backgroundColor: housing.slot,
              boxShadow: DEEP,
            }}
          />
          {options.map((o, i) => {
            const y = last ? (1 - (i / last) * 2) * REACH : 0;
            const on = i === index;
            return (
              <View
                key={o.value}
                style={{
                  position: "absolute",
                  top: HIGH / 2 - 10 + y,
                  start: 74,
                  end: 4,
                  height: 20,
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <View
                  style={{
                    width: 12,
                    height: 3,
                    borderRadius: 2,
                    backgroundColor: on ? t.colors.foreground : housing.tray,
                  }}
                />
                <Text
                  numberOfLines={1}
                  maxFontSizeMultiplier={1.2}
                  style={[
                    letters(t, { size: 12, weight: on ? "800" : "600", lead: 1.2 }),
                    { opacity: on ? 1 : 0.75, flexShrink: 1 },
                  ]}
                >
                  {o.label}
                </Text>
              </View>
            );
          })}
          <View
            pointerEvents="none"
            style={{ position: "absolute", top: HIGH / 2, start: 42, width: 0, height: 0 }}
          >
            <Animated.View
              style={[
                {
                  position: "absolute",
                  left: -5,
                  top: 0,
                  width: 10,
                  height: 40,
                  transformOrigin: "top",
                  backgroundColor: "#6d7078",
                  boxShadow: "inset 3px 0px 0px 0px #7d818a, inset -2px 0px 0px 0px #565960",
                },
                arm,
              ]}
            />
            <Animated.View
              style={[
                {
                  position: "absolute",
                  left: -24,
                  top: -14,
                  width: 48,
                  height: 28,
                  borderRadius: 10,
                  boxShadow: groundOf(t),
                },
                shadow,
              ]}
            />
            <Animated.View
              style={[{ position: "absolute", left: -27, top: -17, width: 54, height: 34 }, grip]}
            >
              <View
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  top: 9,
                  bottom: -7,
                  borderRadius: round,
                  backgroundColor: paint.wall,
                  boxShadow: `inset 0px -2px 0px 0px ${paint.foot}`,
                }}
              />
              <View
                style={{
                  position: "absolute",
                  inset: 0,
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 4,
                  borderRadius: round,
                  backgroundColor: paint.cap,
                  boxShadow: `inset 0px 1px 0px 0px ${paint.rim}, inset 0px -1px 0px 0px ${paint.dim}`,
                }}
              >
                {[0, 1, 2].map((i) => (
                  <View
                    key={i}
                    style={{
                      width: 28,
                      height: 2.5,
                      borderRadius: 2,
                      backgroundColor: paint.wall,
                      boxShadow: `0px 1px 0px 0px ${paint.rim}`,
                    }}
                  />
                ))}
              </View>
            </Animated.View>
          </View>
        </View>
      </GestureDetector>
    </View>
  );
}
