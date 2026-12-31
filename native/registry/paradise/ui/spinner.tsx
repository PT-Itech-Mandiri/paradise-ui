import { type StyleProp, View, type ViewStyle } from "react-native";
import Animated from "react-native-reanimated";
import { IconLoader2 } from "@/registry/paradise/lib/icons";
import { useTheme } from "@/registry/paradise/lib/theme";

const TURN = {
  from: { transform: [{ rotate: "0deg" }] },
  to: { transform: [{ rotate: "360deg" }] },
};
export function Spinner({
  label = "Loading",
  color,
  size = 18,
  style,
}: {
  label?: string;
  color?: string;
  size?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      aria-busy
      style={style}
    >
      {/* It says that something is going on, so with less movement it turns slowly instead of standing still. */}
      <Animated.View
        style={{
          width: size,
          height: size,
          animationName: TURN,
          animationDuration: t.still ? "3s" : "1s",
          animationIterationCount: "infinite",
          animationTimingFunction: "linear",
        }}
      >
        <IconLoader2 color={color ?? t.colors.foreground} size={size} />
      </Animated.View>
    </View>
  );
}
