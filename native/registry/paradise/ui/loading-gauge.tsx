import { Text, View } from "react-native";
import Animated, { useAnimatedProps, useAnimatedStyle } from "react-native-reanimated";
import Svg, { Circle, G, Path, Text as Mark } from "react-native-svg";
import { mix } from "@/registry/paradise/lib/colour";
import {
  DIGITS,
  LoadingGround,
  type LoadingProps,
  partOf,
  useFollows,
  useLeaving,
  useRoom,
  useRounds,
  YELLOW,
} from "@/registry/paradise/lib/loading";
import { letters, useTheme } from "@/registry/paradise/lib/theme";

const R = 66;
const LONG = 2 * Math.PI * R;
/** Where a point lies at so many degrees from the top, and that far from the middle. */
const at = (deg: number, r: number) => {
  const a = (deg * Math.PI) / 180;
  return `${(Math.sin(a) * r).toFixed(2)} ${(-Math.cos(a) * r).toFixed(2)}`;
};
const spokes = (every: number, from: number, to: number) =>
  Array.from(
    { length: 360 / every },
    (_, i) => `M${at(i * every, from)}L${at(i * every, to)}`,
  ).join("");
const GAPS = spokes(9, 58, 74);
const TICKS = spokes(9, 76.5, 80.5);
/** The light behind a needle, fading in ten pieces. */
const TRAIL = Array.from({ length: 10 }, (_, i) => ({
  d: `M${at(-9 * (i + 1), R)}A${R} ${R} 0 0 1 ${at(-9 * i, R)}`,
  opacity: 1 - i / 10,
}));
const Arc = Animated.createAnimatedComponent(Circle);

function Needle({ turn, ink, shade }: { turn: number; ink: string; shade: string }) {
  return (
    <G transform={`rotate(${turn})`}>
      <Path d="M-2.6-34 0-75 2.6-34z" fill={ink} />
      <Path d="M0-34V-75L2.6-34z" fill={shade} />
    </G>
  );
}

/** A gauge as wide as the screen that points at the value. On a phone a quarter of it stands in the corner. */
export function LoadingGauge({
  logo,
  name,
  ...props
}: LoadingProps & {
  /** What the app is called. */
  name?: string;
}) {
  const t = useTheme();
  const { label = "Loading", value, done } = props;
  const part = partOf(value, done);
  const known = part !== null;
  const [room, onLayout] = useRoom();
  const upright = room.width <= room.height;
  const r = Math.max(
    0,
    upright
      ? Math.min(room.width * 0.9, room.height * 0.64)
      : Math.min(room.width * 0.47, room.height * 0.82),
  );
  const mid = upright ? 0 : room.width / 2;
  const [from, span, share] = upright ? [0, 90, 0.25] : [-90, 180, 0.5];
  const round = useRounds(2400, !known, 0.71);
  const full = useFollows(part);
  const leaving = useLeaving(done);
  const arc = useAnimatedProps(() => ({
    strokeDashoffset: (1 - full.get() * share) * LONG,
  }));
  const spin = useAnimatedStyle(() => ({
    transform: [{ rotate: `${-90 + round.get() * 180}deg` }],
  }));
  const point = useAnimatedStyle(() => ({
    transform: [{ rotate: `${from + span * full.get()}deg` }],
  }));
  const dial = { width: r * 2, height: r * 2 };
  const over = { position: "absolute", top: 0, left: 0 } as const;
  const soft = t.colors.mutedForeground;
  const plate = mix(t.colors.foreground, 0.07, t.colors.background);
  const needle = { ink: t.colors.foreground, shade: soft };
  const pairs = upright ? [0, 180, 90, 270] : [0, 180];
  const words = Math.min(46, Math.max(32, Math.min(room.width, room.height) * 0.054));
  return (
    <LoadingGround {...props}>
      <View onLayout={onLayout} style={{ flex: 1, direction: "ltr" }}>
        <View
          style={{
            position: "absolute",
            left: Math.min(64, Math.max(24, room.width * 0.045)),
            top: Math.min(64, Math.max(28, room.height * 0.07)),
            width: Math.min(330, room.width * 0.8),
            gap: 6,
          }}
        >
          {name && (
            <Text style={letters(t, { size: 16, weight: "600", ink: "mutedForeground" })}>
              {name}
            </Text>
          )}
          <Text style={letters(t, { role: "title", size: words, weight: "800", lead: 1.04 })}>
            {label}
          </Text>
        </View>
        <Animated.View
          style={[
            { position: "absolute", left: mid - r, top: room.height - r },
            dial,
            leaving({ y: r * 1.1 }, 450, 150),
          ]}
        >
          <Svg {...dial} viewBox="-100 -100 200 200">
            <Circle r={98} fill={plate} />
            <Circle
              r={R}
              fill="none"
              strokeWidth={13}
              stroke={mix(t.colors.foreground, 0.13, t.colors.background)}
            />
            {known && (
              <Arc
                r={R}
                fill="none"
                strokeWidth={13}
                stroke={t.colors.primary}
                strokeDasharray={[LONG, LONG]}
                rotation={from - 90}
                animatedProps={arc}
              />
            )}
          </Svg>
          {!known && (
            <Animated.View style={[over, dial, spin]}>
              <Svg {...dial} viewBox="-100 -100 200 200">
                {pairs.map((turn) => (
                  <G key={turn} transform={`rotate(${turn})`}>
                    {TRAIL.map((piece) => (
                      <Path
                        key={piece.d}
                        d={piece.d}
                        fill="none"
                        strokeWidth={13}
                        stroke={t.colors.primary}
                        opacity={piece.opacity}
                      />
                    ))}
                  </G>
                ))}
              </Svg>
            </Animated.View>
          )}
          <View style={over}>
            <Svg {...dial} viewBox="-100 -100 200 200">
              <Path d={GAPS} stroke={plate} strokeWidth={1.5} />
              <Path d={TICKS} stroke={soft} strokeWidth={0.7} />
              {[1, 2, 3, 4].map((n) => (
                <G key={n} transform={`rotate(${from + (span * n) / 5})`}>
                  <Mark y={-84.5} textAnchor="middle" fontSize={7.8} fontWeight="800" fill={soft}>
                    {n * 20}
                  </Mark>
                </G>
              ))}
            </Svg>
          </View>
          <Animated.View key={known ? "known" : "idle"} style={[over, dial, known ? point : spin]}>
            <Svg {...dial} viewBox="-100 -100 200 200">
              {(known ? [0] : pairs).map((turn) => (
                <Needle key={turn} turn={turn} {...needle} />
              ))}
            </Svg>
          </Animated.View>
          <View style={over}>
            <Svg {...dial} viewBox="-100 -100 200 200">
              <Circle r={41} fill={mix(YELLOW, 0.82, "#000000")} />
              <Circle r={38} fill={YELLOW} />
            </Svg>
          </View>
        </Animated.View>
        <Animated.View
          style={[
            {
              position: "absolute",
              left: upright ? 0 : mid - r * 0.38,
              bottom: 0,
              width: r * (upright ? 0.36 : 0.76),
              height: r * 0.38,
              alignItems: "center",
              justifyContent: "center",
            },
            leaving({ y: r * 1.1 }, 450, 150),
          ]}
        >
          {known ? (
            <Text
              style={[
                letters(t, {
                  role: "title",
                  size: r * (upright ? 0.155 : 0.19),
                  weight: "800",
                  lead: 1.1,
                  track: -0.05,
                }),
                DIGITS,
                { color: "#261c1b" },
              ]}
            >
              {Math.round(part * 100)}%
            </Text>
          ) : (
            <View style={{ height: r * 0.19, justifyContent: "center" }}>{logo}</View>
          )}
        </Animated.View>
      </View>
    </LoadingGround>
  );
}
