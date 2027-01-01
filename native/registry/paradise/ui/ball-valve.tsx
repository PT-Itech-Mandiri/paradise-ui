import * as React from "react";
import { Pressable, type StyleProp, StyleSheet, Text, View, type ViewStyle } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import Svg, { Circle, Ellipse, G, Path, Rect } from "react-native-svg";
import { type FlipProps, useFlip } from "@/registry/paradise/lib/flip";
import { clamp, focusRing, turned } from "@/registry/paradise/lib/machine";
import { paintOf, type Tone } from "@/registry/paradise/lib/paint";
import { bounce, SPRINGS } from "@/registry/paradise/lib/spring";
import { letters, moves, useTheme } from "@/registry/paradise/lib/theme";

const TURN = { stiffness: 300, damping: 31 };
/** The drawing is one point to a unit. Its corner, and the axle of the lever. */
const WIDE = 256;
const HIGH = 160;
const LEFT = -104;
const TOP = -84;
const AXLE = { x: -7 - LEFT, y: -TOP };
const ARM = 120;
const AROUND = `${-ARM} ${-ARM} ${ARM * 2} ${ARM * 2}`;
const arm = {
  position: "absolute",
  left: AXLE.x - ARM,
  top: AXLE.y - ARM,
  width: ARM * 2,
  height: ARM * 2,
} as const;
const RUN = {
  from: { transform: [{ translateX: 0 }] },
  to: { transform: [{ translateX: 24 }] },
};
const finger = (x: number, y: number) => (Math.atan2(y - AXLE.y, x - AXLE.x) * 180) / Math.PI;

/**
 * A quarter-turn valve in a pipe, for what runs until somebody stops it. The lever along the pipe means open, across it
 * means shut, as on every real one, and the glass on the right shows whether something flows. Turn it or tap it.
 */
export function BallValve({
  label,
  hint = ["Shut", "Open"],
  tone = "yellow",
  disabled = false,
  style,
  ...value
}: FlipProps & {
  label: string;
  /** What it says under the name when it is shut and when it is open. */
  hint?: readonly [string, string];
  tone?: Tone;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const { still } = t;
  /** `at`: 0 across the pipe, 1 along it. */
  const { on, at, drop, press } = useFlip(value, TURN);
  const held = React.useRef({ last: 0, deg: 0 });
  const pan = usePanGesture({
    runOnJS: true,
    enabled: !disabled,
    minDistance: 6,
    onActivate: (e) => {
      held.current = { last: finger(e.x, e.y), deg: at.get() * 90 };
    },
    onUpdate: (e) => {
      const now = finger(e.x, e.y);
      held.current.deg += turned(held.current.last, now);
      held.current.last = now;
      at.set(bounce(clamp(held.current.deg / 90, -0.04, 1.04), SPRINGS.press, still));
    },
    onDeactivate: (e) => drop(e.canceled ? on : held.current.deg > 45),
  });
  const p = paintOf(t, tone);
  const dark = t.mode === "dark";
  const lever = useAnimatedStyle(() => ({
    transform: [{ rotate: `${(-90 + at.get() * 90).toFixed(2)}deg` }],
  }));
  const shadow = useAnimatedStyle(() => ({
    transform: [
      { translateX: 3 },
      { translateY: 8 },
      { rotate: `${(-90 + at.get() * 90).toFixed(2)}deg` },
    ],
  }));
  const flow = useAnimatedStyle(() => ({ opacity: clamp(at.get() * 1.4 - 0.25, 0, 1) }));
  return (
    <View style={[{ alignItems: "center", gap: 4, opacity: disabled ? 0.5 : 1 }, style]}>
      <GestureDetector gesture={pan} touchAction="none">
        <Pressable
          accessibilityRole="switch"
          aria-checked={on}
          accessibilityLabel={label}
          accessibilityValue={{ text: on ? hint[1] : hint[0] }}
          disabled={disabled}
          aria-disabled={disabled || undefined}
          onPress={press}
          // The pipe runs the same way in every language.
          style={[{ width: WIDE, height: HIGH, borderRadius: 14, direction: "ltr" }, focusRing(t)]}
        >
          <View pointerEvents="none" aria-hidden style={StyleSheet.absoluteFill}>
            <Svg width={WIDE} height={HIGH} viewBox={`${LEFT} ${TOP} ${WIDE} ${HIGH}`}>
              <Ellipse cx={24} cy={35} rx={118} ry={6} fill="#000" opacity={0.14} />
              {/* The pipe: a lit half and a shaded half, no line of light on it */}
              <Rect x={-100} y={-19} width={248} height={38} fill={dark ? "#737981" : "#9097a0"} />
              <Rect x={-100} y={5} width={248} height={14} fill="#000" opacity={0.2} />
              {/* The glass */}
              <Rect x={74} y={-12} width={52} height={24} rx={5} fill="#25282d" />
              {/* Flanges with their bolts */}
              {[-74, 50].map((x) => (
                <G key={x}>
                  {[-26, 19].map((y) => (
                    <Rect key={y} x={x - 4} y={y} width={18} height={7} rx={1.5} fill="#4b4f57" />
                  ))}
                  <Rect
                    x={x}
                    y={-31}
                    width={10}
                    height={62}
                    rx={2}
                    fill={dark ? "#858b94" : "#a3a9b1"}
                  />
                  <Rect x={x} y={8} width={10} height={23} rx={2} fill="#000" opacity={0.2} />
                </G>
              ))}
              <Rect
                x={-64}
                y={-27}
                width={114}
                height={54}
                rx={9}
                fill={dark ? "#646a73" : "#7c828b"}
              />
              <Rect x={-64} y={9} width={114} height={18} rx={9} fill="#000" opacity={0.18} />
              <Circle cx={-7} r={31} fill={dark ? "#70767f" : "#8a9099"} />
              <Circle cx={-7} r={24} fill={dark ? "#555b63" : "#6b7179"} />
            </Svg>
            {/* What flows in the glass */}
            <Animated.View
              style={[
                {
                  position: "absolute",
                  left: 76 - LEFT,
                  top: -10 - TOP,
                  width: 48,
                  height: 20,
                  borderRadius: 3.5,
                  overflow: "hidden",
                  backgroundColor: "#2f8f8a",
                },
                flow,
              ]}
            >
              <Animated.View
                style={[
                  { position: "absolute", left: -24, top: 0 },
                  on && !still
                    ? {
                        animationName: RUN,
                        animationDuration: "700ms",
                        animationIterationCount: "infinite",
                        animationTimingFunction: "linear",
                      }
                    : null,
                ]}
              >
                <Svg width={96} height={20} viewBox="0 0 96 20">
                  {[0, 1, 2, 3].map((i) => (
                    <Path key={i} d={`M${i * 24} 0h9l7 10l-7 10h-9l7 -10z`} fill="#1f6a67" />
                  ))}
                </Svg>
              </Animated.View>
            </Animated.View>
            <Animated.View style={[arm, { opacity: 0.24 }, shadow]}>
              <Svg width={ARM * 2} height={ARM * 2} viewBox={AROUND}>
                <Path
                  d="M-15 -11h40l12 2h58a9 9 0 0 1 0 18h-58l-12 2h-40a11 11 0 0 1 0 -22z"
                  fill="#000"
                />
              </Svg>
            </Animated.View>
            <Animated.View style={[arm, lever]}>
              <Svg width={ARM * 2} height={ARM * 2} viewBox={AROUND}>
                <Path d="M-15 -11h40l12 2h12v18h-12l-12 2h-40a11 11 0 0 1 0 -22z" fill="#5b6068" />
                <Path
                  d="M-15 -11h40l12 2h12v14h-12l-12 2h-40a11 11 0 0 1 -11 -9a11 11 0 0 1 11 -9z"
                  fill={dark ? "#8c929b" : "#aab0b8"}
                />
                <Rect x={42} y={-10.5} width={60} height={21} rx={8} fill={p.wall} />
                <Rect x={42} y={-10.5} width={60} height={17} rx={8} fill={p.cap} />
                {[58, 67, 76, 85].map((x) => (
                  <Rect key={x} x={x} y={-7} width={2.6} height={10} rx={1.3} fill={p.wall} />
                ))}
              </Svg>
            </Animated.View>
            <View style={arm}>
              <Svg width={ARM * 2} height={ARM * 2} viewBox={AROUND}>
                <Path d="M-9.5 0L-4.75 -8.2h9.5L9.5 0L4.75 8.2h-9.5z" fill="#4b4f57" />
                <Circle r={4} fill="#6b7179" />
              </Svg>
            </View>
          </View>
        </Pressable>
      </GestureDetector>
      {/* The switch says these words already. */}
      <Pressable
        accessible={false}
        importantForAccessibility="no-hide-descendants"
        aria-hidden
        disabled={disabled}
        onPress={press}
        style={{ alignItems: "center", paddingVertical: 4 }}
      >
        <Text style={letters(t, { size: 14, weight: "700" })}>{label}</Text>
        {/* Both words lie on each other, so the longer one keeps the room. */}
        <View style={{ alignItems: "center" }}>
          {hint.map((h, i) => (
            <Animated.Text
              // oxlint-disable-next-line react/no-array-index-key
              key={i}
              maxFontSizeMultiplier={1.5}
              style={[
                letters(t, { size: 12, weight: "600" }),
                moves(t, ["opacity"]),
                {
                  textAlign: "center",
                  opacity: (i === 1) === on ? 0.75 : 0,
                  marginTop: i === 1 ? -letters(t, { size: 12 }).lineHeight! : 0,
                },
              ]}
            >
              {h}
            </Animated.Text>
          ))}
        </View>
      </Pressable>
    </View>
  );
}
