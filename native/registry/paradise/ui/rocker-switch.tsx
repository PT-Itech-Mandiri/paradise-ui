import type * as React from "react";
import { Pressable, type StyleProp, StyleSheet, Text, View, type ViewStyle } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { type FlipProps, useFlip } from "@/registry/paradise/lib/flip";
import { DEEP, housingOf, paintOf, roundOf, type Tone } from "@/registry/paradise/lib/paint";
import { letters, useTheme, web } from "@/registry/paradise/lib/theme";

/** It goes over its middle and falls to the other side: quick, with one small bounce. */
const TIP = { stiffness: 780, damping: 27 };
/** How far it tips to each side, and how much its two faces are bent towards each other, in degrees. */
const TILT = 15;
const BEND = 8;
const HALF = 37;

/**
 * The mains switch of a machine: a rocker with two faces on one axle, in a frame. Press it, or rock it over with the finger.
 * The bar on the upper face is a lamp and shines when it is on.
 */
export function RockerSwitch({
  label,
  hint,
  tone = "ink",
  disabled = false,
  style,
  ...value
}: FlipProps & {
  label: string;
  /** One line under the name, such as what it feeds. */
  hint?: string;
  tone?: Tone;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const { on, at, drop, press } = useFlip(value, TIP);
  const from = useSharedValue(0);
  const housing = housingOf(t);
  const paint = paintOf(t, tone);
  const pan = usePanGesture({
    enabled: !disabled,
    activeOffsetY: [-5, 5],
    failOffsetX: [-24, 24],
    onActivate: () => {
      "worklet";
      from.set(at.get() > 0.5 ? 1 : 0);
    },
    onUpdate: (e) => {
      "worklet";
      at.set(Math.max(0, Math.min(1, from.get() - e.translationY / 46)));
    },
    onDeactivate: (e) => {
      "worklet";
      scheduleOnRN(drop, e.canceled ? from.get() > 0.5 : at.get() > 0.5);
    },
  });
  // The end that comes out shows its side.
  const side = useAnimatedStyle(() => ({
    transform: [{ scaleY: Math.max(0.12, 0.2 + at.get() * 0.8) }],
  }));
  return (
    <View
      style={[
        { flexDirection: "row", alignItems: "center", gap: 14, opacity: disabled ? 0.5 : 1 },
        style,
      ]}
    >
      <View
        style={{
          ...housing.plate,
          padding: 7,
          paddingBottom: 9,
          borderRadius: roundOf(t, 1, 4, 12),
        }}
      >
        <GestureDetector gesture={pan} touchAction="pan-x">
          <Pressable
            accessibilityRole="switch"
            aria-checked={on}
            accessibilityLabel={label}
            accessibilityHint={hint}
            disabled={disabled}
            aria-disabled={disabled || undefined}
            onPress={press}
            style={[
              {
                width: 52,
                height: 88,
                borderRadius: roundOf(t, 0.7, 3, 8),
                backgroundColor: housing.slot,
                boxShadow: DEEP,
              },
              web({ outlineColor: t.colors.ring, outlineOffset: 3 }),
            ]}
          >
            <Animated.View
              style={[
                {
                  position: "absolute",
                  start: 4,
                  end: 4,
                  top: 74,
                  height: 11,
                  transformOrigin: "top",
                  borderBottomStartRadius: 4,
                  borderBottomEndRadius: 4,
                  backgroundColor: paint.foot,
                },
                side,
              ]}
            />
            <Face at={at} up paint={paint}>
              <View
                style={{
                  width: 4,
                  height: 16,
                  borderRadius: 2,
                  backgroundColor: on ? "#7fe0a2" : paint.foot,
                  boxShadow: on ? "0px 0px 7px 0px #4fc97b" : undefined,
                }}
              />
            </Face>
            <Face at={at} paint={paint}>
              <View
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: 6,
                  borderWidth: 2.5,
                  borderColor: paint.on,
                  opacity: 0.6,
                }}
              />
            </Face>
          </Pressable>
        </GestureDetector>
      </View>
      {/* The switch says these words already. */}
      <Pressable
        accessible={false}
        importantForAccessibility="no-hide-descendants"
        {...web({ tabIndex: -1 })}
        disabled={disabled}
        onPress={press}
        style={{ flexShrink: 1, gap: 2, paddingVertical: 8 }}
      >
        <Text style={letters(t, { size: 14, weight: "700" })}>{label}</Text>
        {hint && <Text style={letters(t, { size: 12, ink: "mutedForeground" })}>{hint}</Text>}
      </Pressable>
    </View>
  );
}
/** One face of the rocker. Both turn round the edge they share. One that looks up gets the light, one that looks down lies in the shade. */
function Face({
  at,
  up = false,
  paint,
  children,
}: {
  at: ReturnType<typeof useFlip>["at"];
  up?: boolean;
  paint: ReturnType<typeof paintOf>;
  children: React.ReactNode;
}) {
  const bend = up ? -BEND : BEND;
  const turn = useAnimatedStyle(() => {
    const deg = (at.get() * 2 - 1) * TILT;
    return { transform: [{ perspective: 280 }, { rotateX: `${(deg + bend).toFixed(2)}deg` }] };
  });
  const shade = useAnimatedStyle(() => {
    const deg = (at.get() * 2 - 1) * TILT + bend;
    return { opacity: Math.max(0, Math.min(0.42, 0.2 - (deg / (TILT + BEND)) * 0.2)) };
  });
  const round = up
    ? { borderTopStartRadius: 4, borderTopEndRadius: 4 }
    : { borderBottomStartRadius: 4, borderBottomEndRadius: 4 };
  return (
    <Animated.View
      style={[
        {
          position: "absolute",
          start: 3,
          end: 3,
          top: up ? 3 : 3 + HALF,
          height: HALF,
          alignItems: "center",
          justifyContent: "center",
          transformOrigin: up ? "bottom" : "top",
          backgroundColor: paint.cap,
          boxShadow: `inset 0px 1px 0px 0px ${up ? paint.rim : paint.dim}`,
          ...round,
        },
        turn,
      ]}
    >
      {children}
      <Animated.View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, { backgroundColor: "#000000", ...round }, shade]}
      />
    </Animated.View>
  );
}
