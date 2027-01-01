import { Pressable, type StyleProp, StyleSheet, Text, View, type ViewStyle } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { type FlipProps, useFlip } from "@/registry/paradise/lib/flip";
import { capOf, DEEP, housingOf, paintOf, roundOf } from "@/registry/paradise/lib/paint";
import { SPRINGS, thrown } from "@/registry/paradise/lib/spring";
import { letters, useTheme, web } from "@/registry/paradise/lib/theme";

/** How far the cap goes. */
const WAY = 36;

/**
 * A slide switch: a ribbed cap in a deep slot. Press it or push it over with the finger. The painted floor of the slot comes into
 * sight behind the cap, and it is on once the cap is past the middle.
 */
export function ToggleSwitch3D({
  label,
  tone = "teal",
  disabled = false,
  style,
  ...value
}: FlipProps & {
  label: string;
  tone?: "teal" | "red" | "navy" | "yellow";
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const { on, at, drop, press } = useFlip(value, SPRINGS.pop);
  const from = useSharedValue(0);
  const last = useSharedValue(0);
  const housing = housingOf(t);
  const floor = paintOf(t, tone);
  const thumb = paintOf(t, "cream");
  const sign = t.rtl ? -1 : 1;
  const pan = usePanGesture({
    enabled: !disabled,
    activeOffsetX: [-4, 4],
    failOffsetY: [-20, 20],
    onActivate: () => {
      "worklet";
      from.set(at.get() > 0.5 ? 1 : 0);
    },
    onUpdate: (e) => {
      "worklet";
      last.set(Date.now());
      at.set(Math.max(-0.06, Math.min(1.06, from.get() + (e.translationX * sign) / WAY)));
    },
    onDeactivate: (e) => {
      "worklet";
      scheduleOnRN(
        drop,
        e.canceled ? from.get() > 0.5 : at.get() + thrown(e.velocityX, last) * sign * 0.0012 > 0.5,
      );
    },
  });
  const move = useAnimatedStyle(() => ({ transform: [{ translateX: at.get() * WAY * sign }] }));
  const paint = useAnimatedStyle(() => ({
    transform: [{ translateX: (at.get() - 1) * 58 * sign }],
  }));
  return (
    <View
      style={[
        { flexDirection: "row", alignItems: "center", gap: 12, opacity: disabled ? 0.5 : 1 },
        style,
      ]}
    >
      <GestureDetector gesture={pan} touchAction="pan-y">
        <Pressable
          accessibilityRole="switch"
          aria-checked={on}
          accessibilityLabel={label}
          disabled={disabled}
          aria-disabled={disabled || undefined}
          onPress={press}
          style={[
            {
              width: 80,
              height: 44,
              flexShrink: 0,
              justifyContent: "center",
              overflow: "hidden",
              borderRadius: roundOf(t, 1.2, 4, 15),
              backgroundColor: housing.slot,
            },
            web({ outlineColor: t.colors.ring, outlineOffset: 3 }),
          ]}
        >
          <Animated.View
            style={[
              {
                position: "absolute",
                top: 0,
                bottom: 0,
                start: 0,
                width: 58,
                backgroundColor: floor.cap,
              },
              paint,
            ]}
          />
          {/* 1 and 0, cut into the floor. */}
          <View
            style={{
              position: "absolute",
              start: 18,
              width: 3,
              height: 12,
              borderRadius: 2,
              backgroundColor: floor.on,
            }}
          />
          <View
            style={{
              position: "absolute",
              end: 13,
              width: 12,
              height: 12,
              borderRadius: 6,
              borderWidth: 2.5,
              borderColor: housing.onSlot,
              opacity: 0.75,
            }}
          />
          <View
            pointerEvents="none"
            style={[
              StyleSheet.absoluteFill,
              { borderRadius: roundOf(t, 1.2, 4, 15), boxShadow: DEEP },
            ]}
          />
          <Animated.View
            style={[
              {
                position: "absolute",
                top: 3,
                start: 3,
                width: 38,
                height: 33,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 4,
                borderRadius: roundOf(t, 1, 3, 11),
                ...capOf(thumb, 4),
              },
              move,
            ]}
          >
            {["a", "b", "c"].map((k) => (
              <View
                key={k}
                style={{
                  width: 3,
                  height: 16,
                  borderRadius: 2,
                  backgroundColor: thumb.wall,
                  boxShadow: `1px 0px 0px 0px ${thumb.rim}`,
                }}
              />
            ))}
          </Animated.View>
        </Pressable>
      </GestureDetector>
      {/* The switch says this already. */}
      <Pressable
        accessible={false}
        importantForAccessibility="no-hide-descendants"
        {...web({ tabIndex: -1 })}
        disabled={disabled}
        onPress={press}
        style={{ flexShrink: 1, paddingVertical: 12 }}
      >
        <Text style={letters(t, { size: 14, weight: "700" })}>{label}</Text>
      </Pressable>
    </View>
  );
}
