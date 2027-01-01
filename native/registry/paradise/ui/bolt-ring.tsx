import * as React from "react";
import { type StyleProp, Text, View, type ViewStyle } from "react-native";
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";
import { feel } from "@/registry/paradise/lib/feel";
import { paintOf, type Tone } from "@/registry/paradise/lib/paint";
import { bounce } from "@/registry/paradise/lib/spring";
import { letters, moves, useTheme } from "@/registry/paradise/lib/theme";

const DRIVE = { stiffness: 150, damping: 21 };
const SIZE = 176;
/** One unit of the drawing, which is 200 wide. */
const UNIT = SIZE / 200;
const HEX = "M10 0L5 8.66h-10L-10 0L-5 -8.66h10z";
/** The order a fitter takes: the next bolt is the one furthest from all that are tight, so the flange closes evenly. */
export function crosswise(n: number): number[] {
  const apart = (a: number, b: number) => Math.min(Math.abs(a - b), n - Math.abs(a - b));
  const all = [0];
  while (all.length < n) {
    const free = Array.from({ length: n }, (_, i) => i).filter((i) => !all.includes(i));
    const worth = (i: number) =>
      Math.min(...all.map((t) => apart(i, t))) * n + apart(i, all.at(-1) ?? 0);
    all.push(free.reduce((best, i) => (worth(i) > worth(best) ? i : best)));
  }
  return all;
}
/** A hexagon bolt from above. Loose it stands high and grey, tight it lies on the flange with a stripe of paint across. */
function Bolt({
  x,
  y,
  tight,
  wait,
  size,
  paint,
}: {
  x: number;
  y: number;
  tight: boolean;
  wait: number;
  size: number;
  paint: string;
}) {
  const { still } = useTheme();
  const turn: SharedValue<number> = useSharedValue(tight ? 1 : 0);
  React.useEffect(() => {
    const go = () => turn.set(bounce(tight ? 1 : 0, DRIVE, still));
    if (still) return go();
    const later = setTimeout(go, wait);
    return () => clearTimeout(later);
  }, [tight, wait, still, turn]);
  const unit = UNIT * size;
  const head = useAnimatedStyle(() => {
    const up = Math.max(0, 1 - turn.get());
    return {
      transform: [
        { translateY: -up * 6 * unit },
        { rotate: `${(turn.get() * 180).toFixed(1)}deg` },
      ],
    };
  });
  const shadow = useAnimatedStyle(() => {
    const up = Math.max(0, 1 - turn.get());
    return { transform: [{ translateX: up * 4 * unit }, { translateY: (1.5 + up * 6) * unit }] };
  });
  const mark = useAnimatedStyle(() => ({
    opacity: Math.max(0, Math.min(1, turn.get() * 5 - 4)),
  }));
  const wide = 26 * unit;
  const at: ViewStyle = {
    position: "absolute",
    left: x * UNIT + SIZE / 2 - wide / 2,
    top: y * UNIT + SIZE / 2 - wide / 2,
    width: wide,
    height: wide,
  };
  const drawing = (children: React.ReactNode) => (
    <Svg width={wide} height={wide} viewBox="-13 -13 26 26">
      {children}
    </Svg>
  );
  return (
    <>
      <Animated.View style={[at, { opacity: 0.24 }, shadow]}>
        {drawing(<Path d={HEX} fill="#000" />)}
      </Animated.View>
      <Animated.View style={[at, head]}>
        {drawing(
          <>
            <Path d={HEX} fill="#4b4f57" />
            <Circle r={7.4} fill="#646973" />
          </>,
        )}
        <Animated.View style={[{ position: "absolute", inset: 0 }, mark]}>
          {drawing(<Path d="M-9 -1.7h18v3.4h-18z" fill={paint} />)}
        </Animated.View>
      </Animated.View>
    </>
  );
}
/**
 * Progress in whole steps, as the bolts of a flange: each step tightens one, crosswise, and paints its mark. For papers that have
 * to be there, tests that have to pass, up to sixteen.
 */
export function BoltRing({
  label,
  value,
  max = 8,
  tone = "teal",
  done = "Done",
  style,
}: {
  label: string;
  /** How many steps are through. */
  value: number;
  /** How many there are, 3 to 16. */
  max?: number;
  tone?: Tone;
  /** Under the numbers when all are through. */
  done?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const order = React.useMemo(() => crosswise(max), [max]);
  const [before, setBefore] = React.useState(value);
  const [from, setFrom] = React.useState(value);
  if (value !== before) {
    setFrom(before);
    setBefore(value);
  }
  const heard = React.useRef(value);
  React.useEffect(() => {
    if (value > heard.current) feel(value >= max ? "success" : "stop");
    heard.current = value;
  }, [value, max]);
  const all = value >= max;
  const dark = t.mode === "dark";
  const size = max > 12 ? 0.86 : 1;
  const places = order.map((place) => {
    const a = ((place / max) * 360 - 90) * (Math.PI / 180);
    return { place, x: Math.cos(a) * 73, y: Math.sin(a) * 73 };
  });
  const paint = paintOf(t, tone).cap;
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={`${value} of ${max}`}
      // A flange is the same in every language.
      style={[{ width: SIZE, height: SIZE, direction: "ltr" }, style]}
    >
      <Svg width={SIZE} height={SIZE} viewBox="-100 -100 200 200">
        <Circle cy={7} r={92} fill="#000" opacity={0.16} />
        <Circle cy={4} r={94} fill={dark ? "#43474e" : "#7b8189"} />
        <Circle r={94} fill={dark ? "#686d76" : "#aab0b8"} />
        {/* The raised face, the bore in the middle and the seats of the bolts */}
        <Circle r={52} fill={dark ? "#565b63" : "#8f959e"} />
        <Circle r={46} fill={t.colors.card} />
        <Path
          d="M-46 0a46 46 0 0 1 92 0a46 41.5 0 0 0 -92 0z"
          fill={t.colors.foreground}
          opacity={0.18}
        />
        {places.map(({ place, x, y }) => (
          <Circle key={place} cx={x} cy={y} r={13 * size} fill={dark ? "#50545c" : "#8f959e"} />
        ))}
      </Svg>
      {places.map(({ place, x, y }, step) => (
        <Bolt
          key={place}
          x={x}
          y={y}
          size={size}
          paint={paint}
          tight={step < value}
          wait={Math.max(0, step - from) * 110}
        />
      ))}
      <View
        aria-hidden
        pointerEvents="none"
        style={{ position: "absolute", inset: 0, alignItems: "center", justifyContent: "center" }}
      >
        {/* The bore does not grow, so what is in it does not either. A screen reader says it too. */}
        <Text
          allowFontScaling={false}
          style={[
            letters(t, { size: 23, weight: "800", lead: 1.1 }),
            { fontVariant: ["tabular-nums"] },
          ]}
        >
          {value}
          <Text style={letters(t, { size: 14, weight: "700", ink: "mutedForeground" })}>
            /{max}
          </Text>
        </Text>
        <Animated.Text
          key={all ? "all" : "not"}
          allowFontScaling={false}
          numberOfLines={2}
          style={[
            letters(t, { size: 11, weight: "600", ink: "mutedForeground", lead: 1.2 }),
            { marginTop: 4, maxWidth: 70, textAlign: "center" },
            moves(t, ["opacity"]),
          ]}
        >
          {all ? done : label}
        </Animated.Text>
      </View>
    </View>
  );
}
