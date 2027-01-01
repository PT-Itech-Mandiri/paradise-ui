import * as React from "react";
import {
  type GestureResponderEvent,
  Pressable,
  type StyleProp,
  View,
  type ViewStyle,
} from "react-native";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { mix } from "@/registry/paradise/lib/colour";
import { feel } from "@/registry/paradise/lib/feel";
import { groundOf, housingOf, paintOf, roundOf } from "@/registry/paradise/lib/paint";
import { bounce, SPRINGS } from "@/registry/paradise/lib/spring";
import { useTheme, web } from "@/registry/paradise/lib/theme";

type CardTone = "cream" | "navy" | "red" | "teal" | "yellow";

/**
 * A slab on springs, for a whole card that is one button. It gives way on the side where it is pressed and settles back
 * level. With less movement asked for it does not tilt.
 */
export function TactileCard({
  tone = "navy",
  children,
  onPress,
  disabled = false,
  accessibilityLabel,
  style,
}: {
  tone?: CardTone;
  children?: React.ReactNode;
  /** Without it the card is only a card. */
  onPress?: () => void;
  disabled?: boolean;
  /** Without it a screen reader reads the words on the card. */
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const { still } = t;
  const rx = useSharedValue(0);
  const ry = useSharedValue(0);
  const press = useSharedValue(0);
  const size = React.useRef({ width: 0, height: 0 });
  const since = React.useRef(0);
  const later = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  React.useEffect(() => () => clearTimeout(later.current), []);
  const down = (e?: GestureResponderEvent) => {
    clearTimeout(later.current);
    since.current = Date.now();
    const { width, height } = size.current;
    const { locationX: x, locationY: y } = e?.nativeEvent ?? {};
    // The corner under the finger goes down first.
    if (!still && width && height && x !== undefined && y !== undefined) {
      rx.set(bounce(-(y / height - 0.5) * 9, SPRINGS.press, still));
      ry.set(bounce((x / width - 0.5) * 9, SPRINGS.press, still));
    }
    press.set(bounce(1, SPRINGS.press, still));
    feel("down");
  };
  const up = () => {
    later.current = setTimeout(
      () => {
        rx.set(bounce(0, SPRINGS.pop, still));
        ry.set(bounce(0, SPRINGS.pop, still));
        press.set(bounce(0, SPRINGS.pop, still));
        feel("up");
      },
      Math.max(0, 80 - (Date.now() - since.current)),
    );
  };
  const surface = useAnimatedStyle(() => ({
    transform: [
      { perspective: 900 },
      { rotateX: `${rx.get().toFixed(2)}deg` },
      { rotateY: `${ry.get().toFixed(2)}deg` },
      { translateY: press.get() * 5 },
    ],
  }));
  const round = roundOf({ ...t, radius: { ...t.radius, control: t.radius.box } }, 1, 3, 18);
  const card = t.colors.card;
  const inside = (
    <>
      <View
        aria-hidden
        style={{
          position: "absolute",
          start: 3,
          end: 3,
          bottom: 0,
          height: "50%",
          borderRadius: round,
          boxShadow: groundOf(t),
        }}
      />
      {/* The base it is pressed into */}
      <View
        aria-hidden
        style={{
          position: "absolute",
          start: 0,
          end: 0,
          top: 16,
          bottom: 0,
          borderRadius: round,
          backgroundColor: housingOf(t).dim,
        }}
      />
      <Animated.View
        style={[
          {
            overflow: "hidden",
            borderRadius: round,
            padding: 20,
            paddingStart: 28,
            backgroundColor: card,
            boxShadow: `inset 0px -2px 0px 0px ${mix(card, 0.88, "#000000")}, inset 0px 0px 0px 1px ${mix(card, 0.9, "#000000")}`,
          },
          surface,
        ]}
      >
        {/* A painted strip let into the edge, to tell the cards apart */}
        <View
          aria-hidden
          style={{
            position: "absolute",
            top: 16,
            bottom: 16,
            start: 12,
            width: 6,
            borderRadius: 3,
            backgroundColor: paintOf(t, tone).cap,
            boxShadow: `inset 0px 1px 1px 0px ${paintOf(t, tone).wall}`,
          }}
        />
        {children}
      </Animated.View>
    </>
  );
  const look: StyleProp<ViewStyle> = [{ paddingBottom: 7, opacity: disabled ? 0.55 : 1 }, style];
  if (!onPress) return <View style={look}>{inside}</View>;
  return (
    <Pressable
      accessible
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      aria-disabled={disabled || undefined}
      disabled={disabled}
      onLayout={(e) => {
        size.current = e.nativeEvent.layout;
      }}
      onPressIn={down}
      onPressOut={up}
      onPress={onPress}
      style={[look, web({ outlineColor: t.colors.ring, outlineOffset: 2 })]}
    >
      {/* The finger is measured against the whole card, not against a word on it. */}
      <View pointerEvents="none">{inside}</View>
    </Pressable>
  );
}
