import * as React from "react";
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from "react-native";
import Animated from "react-native-reanimated";
import { type Feel, feel } from "@/registry/paradise/lib/feel";
import { moves, TOUCH, useTheme, web } from "@/registry/paradise/lib/theme";

const Moving = Animated.createAnimatedComponent(Pressable);
/** Something to press. It moves under the finger as the style says, and is at least 44 points to touch. */
export function Press({
  look,
  style,
  height = TOUCH,
  haptic,
  shifts = true,
  disabled,
  onPressIn,
  onPressOut,
  ...props
}: Omit<PressableProps, "style" | "children"> & {
  children?: React.ReactNode;
  /** The style while a finger is on it, over `style`. */
  look?: ViewStyle;
  style?: StyleProp<ViewStyle>;
  /** How high it is drawn, so the rest up to 44 points can be added around it. */
  height?: number;
  haptic?: Feel | null;
  /** False for a row or a tab, which stay where they are. */
  shifts?: boolean;
}) {
  const t = useTheme();
  const [down, setDown] = React.useState(false);
  const { scale, shift } = t.press;
  const drop = t.depth.drop;
  return (
    <Moving
      accessible
      disabled={disabled}
      aria-disabled={disabled ?? undefined}
      hitSlop={Math.max(0, Math.ceil((TOUCH - height) / 2))}
      onPressIn={(e) => {
        setDown(true);
        if (haptic) feel(haptic);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        setDown(false);
        onPressOut?.(e);
      }}
      style={[
        web({ outlineColor: t.colors.ring, outlineOffset: 2 }),
        moves(t, ["transform", "backgroundColor", "borderColor", "boxShadow", "opacity"]),
        shifts && {
          transform:
            down && !t.still
              ? [{ translateX: shift }, { translateY: drop }, { scale }]
              : [{ translateX: 0 }, { translateY: 0 }, { scale: 1 }],
        },
        style as ViewStyle,
        down && look,
        disabled && { opacity: 0.5 },
      ]}
      {...props}
    />
  );
}
