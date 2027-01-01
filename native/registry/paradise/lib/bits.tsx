import * as React from "react";
import { View } from "react-native";
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useTheme } from "@/registry/paradise/lib/theme";

const FOR = 1600;
/** A number from 0 to 1 that is the same for the same piece, so a throw draws alike every time it is drawn. */
const chance = (i: number, k: number) => {
  const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return v - Math.floor(v);
};
/**
 * Bits of cut paper that fly up from the middle of the box round this and come down. Nothing is read aloud and nothing
 * takes a touch, and with reduced motion nothing flies. Give it another `key` to throw again.
 */
export function Burst({
  colors,
  count = 30,
  reach = 240,
}: {
  colors: readonly string[];
  count?: number;
  reach?: number;
}) {
  const t = useTheme();
  const at = useSharedValue(0);
  const [done, setDone] = React.useState(false);
  React.useEffect(() => {
    at.set(withTiming(1, { duration: FOR, easing: Easing.linear }));
    const timer = setTimeout(() => setDone(true), FOR);
    return () => clearTimeout(timer);
  }, [at]);
  if (t.still || done) return null;
  return (
    <View
      aria-hidden
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      pointerEvents="none"
      style={{ position: "absolute", top: "50%", left: "50%", zIndex: 60 }}
    >
      {Array.from({ length: count }, (_, i) => (
        <Bit key={i} i={i} count={count} reach={reach} at={at} color={colors[i % colors.length]!} />
      ))}
    </View>
  );
}
function Bit({
  i,
  count,
  reach,
  at,
  color,
}: {
  i: number;
  count: number;
  reach: number;
  at: SharedValue<number>;
  color: string;
}) {
  const a = (i / count) * Math.PI * 2 + chance(i, 1) * 0.5;
  const far = reach * (0.55 + chance(i, 2) * 0.7);
  const x = Math.cos(a) * far;
  const y = Math.sin(a) * far * 0.85 - reach * 0.25;
  const spin = (chance(i, 3) - 0.5) * 900;
  const size = 6 + chance(i, 4) * 8;
  const long = 0.65 + chance(i, 5) * 0.35;
  const style = useAnimatedStyle(() => {
    const p = Math.min(1, at.get() / long);
    // Out fast, then down.
    const out = Math.min(1, p / 0.34);
    const ease = 1 - (1 - out) ** 3;
    const fall = Math.max(0, (p - 0.34) / 0.66);
    return {
      opacity: 1 - fall * fall,
      transform: [
        { translateX: x * ease * (1 + fall * 0.2) },
        { translateY: y * ease + reach * 1.1 * fall * fall },
        { rotate: `${spin * p}deg` },
        { scaleY: Math.cos(p * 14 + i) },
      ],
    };
  });
  return (
    <Animated.View
      style={[
        {
          position: "absolute",
          width: size,
          height: size * (0.6 + chance(i, 6) * 0.8),
          borderRadius: i % 4 === 3 ? size : 1,
          backgroundColor: color,
        },
        style,
      ]}
    />
  );
}
