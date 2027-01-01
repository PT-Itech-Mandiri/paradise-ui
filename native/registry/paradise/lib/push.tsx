import * as React from "react";
import { type GestureResponderEvent, StyleSheet, View } from "react-native";
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { feel } from "@/registry/paradise/lib/feel";
import { groundOf, type Paint, roundOf } from "@/registry/paradise/lib/paint";
import { bounce, SPRINGS } from "@/registry/paradise/lib/spring";
import { moves, type Theme, useTheme } from "@/registry/paradise/lib/theme";

export type PushSize = "sm" | "md" | "lg";
export const PUSH = {
  sm: { depth: 5, height: 36, pad: 14, gap: 6, font: 13, round: [1, 3, 11] },
  md: { depth: 7, height: 48, pad: 22, gap: 8, font: 15, round: [1.25, 4, 15] },
  lg: { depth: 9, height: 60, pad: 32, gap: 10, font: 18, round: [1.6, 5, 19] },
} as const;
const cornerOf = (t: Theme, size: PushSize) => {
  const [by, least, most] = PUSH[size].round;
  return roundOf(t, by, least, most);
};

/** Pressed with a finger: from 0, up, to 1, down. A short tap still goes all the way. */
export function usePush({ rest = 0, disabled = false }: { rest?: number; disabled?: boolean }) {
  const t = useTheme();
  const { still } = t;
  const at = useSharedValue(rest);
  const lean = useSharedValue(0);
  const since = React.useRef<number | null>(null);
  const later = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  const width = React.useRef(0);
  React.useEffect(() => {
    if (since.current === null) at.set(bounce(rest, SPRINGS.pop, still));
  }, [rest, still, at]);
  React.useEffect(() => () => clearTimeout(later.current), []);
  const down = (e?: GestureResponderEvent) => {
    if (disabled || since.current !== null) return;
    clearTimeout(later.current);
    since.current = Date.now();
    const x = e?.nativeEvent?.locationX;
    lean.set(x !== undefined && width.current ? (x / width.current) * 2 - 1 : 0);
    at.set(bounce(1, SPRINGS.press, still));
    feel("down");
  };
  const up = () => {
    if (since.current === null) return;
    const wait = Math.max(0, 80 - (Date.now() - since.current));
    since.current = null;
    later.current = setTimeout(() => {
      at.set(bounce(rest, SPRINGS.pop, still));
      feel("up");
    }, wait);
  };
  return { at, lean, down, up, width };
}
/** What a cap is made of: a soft shadow on the ground, the side, and the matte top that goes down. */
export function PushBody({
  at,
  lean,
  tilt = 0.7,
  paint,
  size,
  square = false,
  under,
  children,
  onWidth,
}: {
  at: SharedValue<number>;
  lean: SharedValue<number>;
  tilt?: number;
  paint: Paint;
  size: PushSize;
  square?: boolean;
  /** Between the paint and the words: a colour that comes in, a bar that fills. */
  under?: React.ReactNode;
  children: React.ReactNode;
  onWidth: (width: number) => void;
}) {
  const t = useTheme();
  const { depth, height, pad } = PUSH[size];
  const round = cornerOf(t, size);
  const cap = useAnimatedStyle(() => ({
    transform: [
      { translateY: depth * at.get() * 0.86 },
      { rotate: `${(lean.get() * at.get() * tilt).toFixed(3)}deg` },
    ],
  }));
  // Further in, less light falls on it.
  const shade = useAnimatedStyle(() => ({ opacity: Math.max(0, Math.min(1, at.get())) }));
  const ground = useAnimatedStyle(() => ({ opacity: Math.max(0, 1 - at.get() * 0.6) }));
  return (
    <View style={{ paddingBottom: depth }} onLayout={(e) => onWidth(e.nativeEvent.layout.width)}>
      <Animated.View
        style={[
          {
            position: "absolute",
            start: 2,
            end: 2,
            bottom: 0,
            height: "50%",
            borderRadius: round,
            boxShadow: groundOf(t),
          },
          ground,
        ]}
      />
      <View
        style={{
          position: "absolute",
          start: 0,
          end: 0,
          top: "25%",
          bottom: 0,
          borderRadius: round,
          backgroundColor: paint.wall,
          boxShadow: `inset 0px -2px 0px 0px ${paint.foot}`,
        }}
      />
      <Animated.View
        style={[
          {
            minHeight: height,
            minWidth: height,
            paddingHorizontal: square ? 0 : pad,
            paddingVertical: square ? 0 : 6,
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
            borderRadius: round,
            backgroundColor: paint.cap,
          },
          cap,
        ]}
      >
        <View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            {
              borderRadius: round,
              boxShadow: `inset 0px 1px 0px 0px ${paint.rim}, inset 0px -2px 0px 0px ${paint.dim}`,
            },
          ]}
        />
        {/* What fills the cap covers its rim too. */}
        {under}
        <Animated.View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            { borderRadius: round, backgroundColor: "rgba(0, 0, 0, 0.14)" },
            shade,
          ]}
        />
        {children}
      </Animated.View>
    </View>
  );
}
/** A tick that is drawn from left to right. */
export function DrawnTick({ on, size = 20, color }: { on: boolean; size?: number; color: string }) {
  const t = useTheme();
  const part = {
    ...moves(t, ["transform"], on ? 280 : 120),
    position: "absolute",
    width: size,
    height: size,
    overflow: "hidden",
  } as const;
  return (
    <View aria-hidden style={{ width: size, height: size, overflow: "hidden" }}>
      <Animated.View style={[part, { transform: [{ translateX: on ? 0 : -size }] }]}>
        <Animated.View style={[part, { transform: [{ translateX: on ? 0 : size }] }]}>
          <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
            <Path
              d="M4.5 12.8l4.9 4.9L19.8 6.6"
              stroke={color}
              strokeWidth={3.6}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
        </Animated.View>
      </Animated.View>
    </View>
  );
}
