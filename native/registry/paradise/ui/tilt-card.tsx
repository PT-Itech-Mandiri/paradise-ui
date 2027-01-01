import * as React from "react";
import { type StyleProp, View, type ViewProps, type ViewStyle } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { mix } from "@/registry/paradise/lib/colour";
import { feel } from "@/registry/paradise/lib/feel";
import { bounce } from "@/registry/paradise/lib/spring";
import { useTheme } from "@/registry/paradise/lib/theme";

const HAND = { stiffness: 260, damping: 26 };
const FREE = { stiffness: 120, damping: 17 };
type Tilt = {
  /** From -1 to 1, and how far it is from lying flat. */
  x: SharedValue<number>;
  y: SharedValue<number>;
  lift: SharedValue<number>;
  max: number;
};
const Layers = React.createContext<Tilt | null>(null);

const BANDS = ["#f6b9c6", "#f8dca4", "#e6efab", "#a9e0c4", "#a4cdee", "#c4b5ef"];
const STOPS = [...BANDS, ...BANDS, BANDS[0]!];
/**
 * A quiet film of colour that is printed on a card. It gets clearer the further the card is turned, and slides under it.
 * `x` and `y` say how far it is turned, both from -1 to 1.
 */
export function Foil({ x, y }: { x: SharedValue<number>; y: SharedValue<number> }) {
  const id = React.useId();
  const film = useAnimatedStyle(() => ({
    opacity: Math.min(1, Math.hypot(x.get(), y.get())) * 0.42,
  }));
  const sheet = useAnimatedStyle(() => ({
    transform: [{ translateX: x.get() * 48 }, { translateY: y.get() * 36 }],
  }));
  return (
    <Animated.View
      aria-hidden
      pointerEvents="none"
      style={[
        { position: "absolute", inset: 0, overflow: "hidden", mixBlendMode: "soft-light" },
        film,
      ]}
    >
      <Animated.View style={[{ position: "absolute", inset: "-45%" }, sheet]}>
        <Svg width="100%" height="100%">
          <Defs>
            <LinearGradient id={id} x1="0" y1="0" x2="1" y2="0.4">
              {STOPS.map((c, i) => (
                <Stop key={i} offset={i / (STOPS.length - 1)} stopColor={c} />
              ))}
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill={`url(#${id})`} />
        </Svg>
      </Animated.View>
    </Animated.View>
  );
}

/**
 * A card with weight: it gives way under a finger, has an edge, and what stands in a `TiltLayer` moves as far as it is deep.
 * `foil` prints a quiet film of colour on it that only shows while the card is turned.
 */
export function TiltCard({
  max = 11,
  scale = 1.03,
  disabled = false,
  onTilt,
  foil = false,
  radius = 18,
  style,
  children,
  ...props
}: Omit<ViewProps, "style"> & {
  /** Degrees at the edge. */
  max?: number;
  /** How much it grows while a finger is on it. */
  scale?: number;
  disabled?: boolean;
  /** Where the finger takes it: x and y from -1 to 1, and how far it is from lying flat. Both 0 when it is let go. */
  onTilt?: (x: number, y: number, lift: number) => void;
  foil?: boolean;
  /** Corners of the card. */
  radius?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const { still } = t;
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const lift = useSharedValue(0);
  const box = React.useRef({ w: 1, h: 1 });
  const to = (nx: number, ny: number, up: number, set = HAND) => {
    x.set(bounce(nx, set, still));
    y.set(bounce(ny, set, still));
    lift.set(bounce(up, set, still));
    onTilt?.(nx, ny, up);
  };
  const at = (px: number, py: number) => {
    if (still) return;
    const part = (v: number) => Math.max(-1, Math.min(1, v * 2 - 1));
    to(part(px / box.current.w), part(py / box.current.h), 0.8);
  };
  const pan = usePanGesture({
    testID: "tilt-card",
    enabled: !disabled,
    runOnJS: true,
    // Down and up still scrolls the page.
    activeOffsetX: [-6, 6],
    failOffsetY: [-14, 14],
    onBegin: (e) => {
      if (!still) feel("press");
      at(e.x, e.y);
    },
    onUpdate: (e) => at(e.x, e.y),
    onFinalize: () => to(0, 0, 0, FREE),
  });
  const card = useAnimatedStyle(() => ({
    transform: [
      { perspective: 900 },
      { rotateX: `${-y.get() * max}deg` },
      { rotateY: `${x.get() * max}deg` },
      { scale: 1 + (scale - 1) * lift.get() },
    ],
  }));
  // The edge shows on the side that comes up; the shadow goes the other way and further off.
  const edge = useAnimatedStyle(() => ({
    transform: [{ translateX: x.get() * 3.2 }, { translateY: y.get() * 3.2 + 1.5 }],
  }));
  const shadow = useAnimatedStyle(() => ({
    opacity: 0.5 + lift.get() * 0.5,
    transform: [
      { translateX: -x.get() * 11 },
      { translateY: 6 - y.get() * 9 + lift.get() * 8 },
      { scale: 0.96 + lift.get() * 0.02 },
    ],
  }));
  const tilt = React.useMemo(() => ({ x, y, lift, max }), [x, y, lift, max]);
  const round = { borderRadius: radius };
  return (
    <GestureDetector gesture={pan} touchAction="pan-y">
      <View
        onLayout={(e) => {
          box.current = { w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height };
        }}
        style={[round, style]}
        {...props}
      >
        <Animated.View
          pointerEvents="none"
          style={[
            round,
            {
              position: "absolute",
              inset: "3%",
              boxShadow: "0px 10px 26px 4px rgba(24, 16, 30, 0.3)",
            },
            shadow,
          ]}
        />
        <Animated.View style={[{ flex: 1 }, round, card]}>
          <Animated.View
            style={[
              round,
              {
                position: "absolute",
                inset: 0,
                backgroundColor: mix(t.colors.card, 0.62, "#3a2c22"),
              },
              edge,
            ]}
          />
          <View style={[round, { flex: 1, overflow: "hidden", backgroundColor: t.colors.card }]}>
            <Layers value={tilt}>{children}</Layers>
            {foil && <Foil x={x} y={y} />}
          </View>
        </Animated.View>
      </View>
    </GestureDetector>
  );
}
/** Something that stands before the card (`depth` above 0) or behind it (below 0), in points. */
export function TiltLayer({
  depth = 40,
  style,
  children,
}: {
  depth?: number;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
}) {
  const tilt = React.use(Layers);
  const move = useAnimatedStyle(() => {
    if (!tilt) return {};
    const by = depth * Math.sin((tilt.max * Math.PI) / 180);
    return {
      transform: [
        { translateX: tilt.x.get() * by },
        { translateY: tilt.y.get() * by },
        { scale: 1 + (Math.max(0, depth) / 1400) * tilt.lift.get() },
      ],
    };
  });
  return (
    <Animated.View pointerEvents="none" style={[style, move]}>
      {children}
    </Animated.View>
  );
}
