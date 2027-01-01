import { Text, View } from "react-native";
import Animated, { Easing, useAnimatedStyle } from "react-native-reanimated";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { mix } from "@/registry/paradise/lib/colour";
import {
  DIGITS,
  LoadingGround,
  type LoadingProps,
  partOf,
  useFollows,
  useRoom,
  useRounds,
  YELLOW,
} from "@/registry/paradise/lib/loading";
import { letters, useTheme } from "@/registry/paradise/lib/theme";

const WHEEL =
  "M57.04 0A57.04 57.04 0 0 1-28.52 49.4A57.04 57.04 0 0 1-28.52-49.4A57.04 57.04 0 0 1 57.04 0ZM6.7 0A6.7 6.7 0 0 0-3.35-5.8A6.7 6.7 0 0 0-3.35 5.8A6.7 6.7 0 0 0 6.7 0ZM5.46-19.74A4.96 4.96 0 0 0 8.1-15.35A17.36 17.36 0 0 1 12.1-12.45A4.96 4.96 0 0 0 17.09-11.29L33.51-16.62A4.96 4.96 0 0 0 36.1-24.09A43.4 43.4 0 0 0 11.76-41.78A4.96 4.96 0 0 0 5.46-37ZM20.46-.91A4.96 4.96 0 0 0 17.11 2.96A17.36 17.36 0 0 1 15.58 7.66A4.96 4.96 0 0 0 16.02 12.76L26.16 26.73A4.96 4.96 0 0 0 34.07 26.89A43.4 43.4 0 0 0 43.37-1.73A4.96 4.96 0 0 0 36.88-6.25ZM7.19 19.18A4.96 4.96 0 0 0 2.47 17.18A17.36 17.36 0 0 1-2.47 17.18A4.96 4.96 0 0 0-7.19 19.18L-17.34 33.14A4.96 4.96 0 0 0-15.04 40.71A43.4 43.4 0 0 0 15.04 40.71A4.96 4.96 0 0 0 17.34 33.14ZM-16.02 12.76A4.96 4.96 0 0 0-15.58 7.66A17.36 17.36 0 0 1-17.11 2.96A4.96 4.96 0 0 0-20.46-.91L-36.88-6.25A4.96 4.96 0 0 0-43.37-1.73A43.4 43.4 0 0 0-34.07 26.89A4.96 4.96 0 0 0-26.16 26.73ZM-17.09-11.29A4.96 4.96 0 0 0-12.1-12.45A17.36 17.36 0 0 1-8.1-15.35A4.96 4.96 0 0 0-5.46-19.74L-5.46-37A4.96 4.96 0 0 0-11.76-41.78A43.4 43.4 0 0 0-36.1-24.09A4.96 4.96 0 0 0-33.51-16.62Z";
const turn = Easing.bezierFn(0.5, 0, 0.3, 1);
/** A wave of 180 points, as many times as it takes, and what is below it. */
const wave = (wide: number, high: number) =>
  `M0 24${"q45 -18 90 0t90 0".repeat(Math.ceil(wide / 180))}V${high}H0z`;
const ROLL = {
  from: { transform: [{ translateX: -180 }] },
  to: { transform: [{ translateX: 0 }] },
};
const FALL = { from: { transform: [{ translateY: -60 }] }, to: { transform: [{ translateY: 0 }] } };

/** A valve is turned open and the page fills up, as high as the value says. */
export function LoadingFill({
  name,
  ...props
}: Omit<LoadingProps, "logo"> & {
  /** What the app is called. */
  name?: string;
}) {
  const t = useTheme();
  const { label = "Loading", value, done } = props;
  const part = partOf(value, done);
  const known = part !== null;
  const [room, onLayout] = useRoom();
  const { width, height } = room;
  const upright = width <= height;
  const d = Math.max(0, Math.min(width * 0.56, height * 0.46, 400));
  const x = width * (upright ? 0.76 : 0.7);
  const y = height * (upright ? 0.38 : 0.32);
  const side = Math.min(96, Math.max(24, width * 0.07));
  const top = done ? -40 : known ? height * (1 - part) : height * 0.75;
  const round = useRounds(2800, !known);
  const full = useFollows(part, 500);
  const wheel = useAnimatedStyle(() => {
    const p = round.get();
    const idle =
      p < 0.46 ? 144 * turn(p / 0.46) : p < 0.5 ? 144 : 144 + 144 * turn((p - 0.5) / 0.5);
    return { transform: [{ rotate: `${known ? 720 * full.get() : idle}deg` }] };
  });
  const rises = {
    transitionProperty: "transform",
    transitionDuration: t.still ? 0 : done ? 380 : 500,
    transitionTimingFunction: "ease-in-out",
  } as const;
  const loops = (name: typeof ROLL | typeof FALL, ms: number) =>
    t.still
      ? null
      : ({
          animationName: name,
          animationDuration: ms,
          animationIterationCount: "infinite",
          animationTimingFunction: "linear",
        } as const);
  const grey = (share: number) => mix(t.colors.mutedForeground, share, t.colors.background);
  const [steel, low, high] = [grey(0.48), grey(0.68), grey(0.34)];
  const red = t.colors.primary;
  const dark = mix(red, 0.78, "#000000");
  const big = Math.min(68, Math.max(34, Math.min(width, height) * 0.086));
  /** The words, dry above the water and light under it. */
  const words = (wet: boolean) => {
    const ink = wet ? t.colors.primaryForeground : t.colors.foreground;
    const soft = wet ? t.colors.primaryForeground : t.colors.mutedForeground;
    return (
      <>
        <View
          style={{
            position: "absolute",
            left: side,
            top: upright ? 28 : Math.min(140, Math.max(32, height * 0.17)),
            width: upright ? Math.max(0, x - d * 0.12 - side - 8) : Math.min(width * 0.78, 520),
            gap: 8,
          }}
        >
          {name && (
            <Text style={[letters(t, { size: 16, weight: "600" }), { color: soft }]}>{name}</Text>
          )}
          <Text
            style={[
              letters(t, { role: "title", size: big, weight: "800", lead: 1.05 }),
              { color: ink },
            ]}
          >
            {label}
          </Text>
        </View>
        {known && (
          <Text
            style={[
              letters(t, { role: "title", size: 36, weight: "800", lead: 1.1 }),
              DIGITS,
              {
                position: "absolute",
                left: side,
                top: height - Math.max(16, height * 0.03) - 40,
                color: ink,
              },
            ]}
          >
            {Math.round(part * 100)}%
          </Text>
        )}
      </>
    );
  };
  const u = d / 200;
  const pipe = (from: number, to: number) => (
    <View
      style={{
        position: "absolute",
        left: x - 23 * u,
        top: from,
        width: 46 * u,
        height: Math.max(0, to - from),
        backgroundColor: steel,
        borderRightWidth: 14 * u,
        borderRightColor: low,
      }}
    />
  );
  return (
    <LoadingGround {...props}>
      <View onLayout={onLayout} style={{ flex: 1, overflow: "hidden", direction: "ltr" }}>
        <View
          style={{
            position: "absolute",
            left: x - 15 * u,
            top: y + 92 * u,
            width: 30 * u,
            height,
            overflow: "hidden",
            backgroundColor: red,
          }}
        >
          <Animated.View style={loops(FALL, 560)}>
            {Array.from({ length: Math.ceil(height / 60) + 2 }, (_, i) => (
              <View
                key={i}
                style={{
                  width: 3.4 * u,
                  height: 22,
                  marginLeft: 13 * u,
                  marginBottom: 38,
                  borderRadius: 2,
                  backgroundColor: dark,
                }}
              />
            ))}
          </Animated.View>
        </View>
        {pipe(0, y - 52 * u)}
        {pipe(y + 40 * u, y + 92 * u)}
        <View style={{ position: "absolute", left: x - d / 2, top: y - d / 2 }}>
          <Svg width={d} height={d} viewBox="-100 -100 200 200">
            <Rect x={-36} y={-74} width={72} height={13} rx={3} fill={high} />
            <Rect x={-36} y={-60} width={72} height={11} rx={3} fill={low} />
            <Rect x={-36} y={50} width={72} height={13} rx={3} fill={high} />
            <Rect x={-36} y={64} width={72} height={11} rx={3} fill={low} />
            <Rect x={-31} y={88} width={62} height={12} rx={3} fill={high} />
            <Path d="M-34-52H34L46-20V20L34 52H-34L-46 20V-20z" fill={steel} />
            <Path d="M12-52H34L46-20V20L34 52H12z" fill={low} />
          </Svg>
          <View style={{ position: "absolute", top: 6 * u }}>
            <Animated.View style={wheel}>
              <Svg width={d} height={d} viewBox="-100 -100 200 200">
                <Path d={WHEEL} fill={mix(YELLOW, 0.82, "#000000")} />
              </Svg>
            </Animated.View>
          </View>
          <Animated.View style={[{ position: "absolute" }, wheel]}>
            <Svg width={d} height={d} viewBox="-100 -100 200 200">
              <Path d={WHEEL} fill={YELLOW} />
              <Circle r={8.5} fill={mix(t.colors.mutedForeground, 0.55, "#000000")} />
            </Svg>
          </Animated.View>
        </View>
        {words(false)}
        <Animated.View
          pointerEvents="none"
          style={[
            { position: "absolute", left: 0, top: 0, width, transform: [{ translateY: top }] },
            rises,
          ]}
        >
          <View style={{ position: "absolute", top: -36, left: 0 }}>
            <Animated.View style={loops(ROLL, 2800)}>
              <Svg width={width + 360} height={48}>
                <Path d={wave(width + 360, 48)} fill={mix(red, 0.55, t.colors.background)} />
              </Svg>
            </Animated.View>
          </View>
          <View style={{ position: "absolute", top: -24, left: 0 }}>
            <Animated.View style={loops(ROLL, 1400)}>
              <Svg width={width + 360} height={48}>
                <Path d={wave(width + 360, 48)} fill={red} />
              </Svg>
            </Animated.View>
          </View>
          <View
            style={{
              position: "absolute",
              top: 10,
              width,
              height: height + 40,
              overflow: "hidden",
              backgroundColor: red,
            }}
          >
            <Animated.View
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              aria-hidden
              style={[{ width, height, transform: [{ translateY: -top - 10 }] }, rises]}
            >
              {words(true)}
            </Animated.View>
          </View>
        </Animated.View>
      </View>
    </LoadingGround>
  );
}
