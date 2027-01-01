import type { StyleProp, ViewStyle } from "react-native";
import Animated from "react-native-reanimated";
import { seen } from "@/registry/paradise/lib/colour";
import { useTheme } from "@/registry/paradise/lib/theme";

const BREATHE = { "0%": { opacity: 1 }, "50%": { opacity: 0.5 }, "100%": { opacity: 1 } };
/** Holds the place of what is loading, in its size: `style={{ width: 120, height: 14 }}`. */
export function Skeleton({ style }: { style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  return (
    <Animated.View
      aria-hidden
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        {
          height: 16,
          borderRadius: t.radius.item,
          backgroundColor: seen(t.colors.foreground, 0.11),
        },
        !t.still && {
          animationName: BREATHE,
          animationDuration: "2s",
          animationIterationCount: "infinite",
          animationTimingFunction: "ease-in-out",
        },
        style,
      ]}
    />
  );
}
