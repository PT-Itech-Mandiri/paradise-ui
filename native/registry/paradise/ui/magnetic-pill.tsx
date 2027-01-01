import * as React from "react";
import { Pressable, type StyleProp, View, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { dressed, wordsOf } from "@/registry/paradise/lib/children";
import { feel } from "@/registry/paradise/lib/feel";
import { paintOf, type Tone } from "@/registry/paradise/lib/paint";
import { DrawnTick } from "@/registry/paradise/lib/push";
import { bounce, SPRINGS } from "@/registry/paradise/lib/spring";
import { letters, useTheme, web } from "@/registry/paradise/lib/theme";

/** How far in a chosen one stays, of all its depth. */
const LATCHED = 0.55;
const DEPTH = 5;
/**
 * A push-push pill. The first press catches it half way in and draws a tick in its socket, the next one lets it out. Its width
 * never changes, so a row of filters stays where it is.
 */
export function MagneticPill({
  children,
  tone = "navy",
  selected = false,
  onPress,
  size = "md",
  disabled = false,
  accessibilityLabel,
  style,
}: {
  children?: React.ReactNode;
  tone?: Tone;
  selected?: boolean;
  size?: "sm" | "md";
  onPress?: () => void;
  disabled?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const { still } = t;
  const rest = selected ? LATCHED : 0;
  const press = useSharedValue(rest);
  const held = React.useRef(false);
  React.useEffect(() => {
    if (!held.current) press.set(bounce(rest, SPRINGS.pop, still));
  }, [rest, still, press]);
  const face = useAnimatedStyle(() => ({ transform: [{ translateY: DEPTH * press.get() }] }));
  const paint = paintOf(t, selected ? tone : "cream");
  const small = size === "sm";
  const height = small ? 32 : 40;
  const socket = small ? 18 : 22;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? wordsOf(children)}
      accessibilityState={{ selected, disabled }}
      {...web({ "aria-pressed": selected })}
      disabled={disabled}
      hitSlop={Math.max(0, Math.ceil((44 - height - DEPTH) / 2))}
      onPressIn={() => {
        held.current = true;
        press.set(bounce(1, SPRINGS.press, still));
        feel(selected ? "off" : "on");
      }}
      onPressOut={() => {
        held.current = false;
        press.set(bounce(rest, SPRINGS.pop, still));
      }}
      onPress={onPress}
      style={[
        { alignSelf: "flex-start", paddingBottom: DEPTH, opacity: disabled ? 0.5 : 1 },
        web({ outlineColor: t.colors.ring, outlineOffset: 2 }),
        style,
      ]}
    >
      <View
        aria-hidden
        style={{
          position: "absolute",
          start: 0,
          end: 0,
          top: "25%",
          bottom: 0,
          borderRadius: 999,
          backgroundColor: paint.wall,
          boxShadow: "0px 3px 5px 0px rgba(0, 0, 0, 0.2)",
        }}
      />
      <Animated.View
        style={[
          {
            minHeight: height,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            paddingStart: small ? 8 : 10,
            paddingEnd: small ? 14 : 18,
            borderRadius: 999,
            backgroundColor: paint.cap,
            boxShadow: `inset 0px 1px 0px 0px ${paint.rim}, inset 0px -1px 0px 0px ${paint.dim}`,
          },
          face,
        ]}
      >
        <View
          aria-hidden
          style={{
            width: socket,
            height: socket,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: socket,
            backgroundColor: paint.wall,
            boxShadow: "inset 0px 1.5px 2px 0px rgba(0, 0, 0, 0.3)",
          }}
        >
          <DrawnTick on={selected} size={small ? 14 : 16} color={paint.on} />
        </View>
        {dressed(children, {
          color: paint.on,
          size: 16,
          text: letters(t, { size: small ? 12 : 14, weight: "700" }),
        })}
      </Animated.View>
    </Pressable>
  );
}
