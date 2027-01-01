import { Text, View } from "react-native";
import Animated, {
  type SharedValue,
  useAnimatedProps,
  useAnimatedStyle,
} from "react-native-reanimated";
import Svg, { Path, Rect } from "react-native-svg";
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

const RUN =
  "H56a32 32 0 0 1 32 32V230a32 32 0 0 0 32 32H244a76 76 0 0 0 0-152a76 76 0 0 0 0 152H360a32 32 0 0 0 32-32V174a32 32 0 0 1 32-32H480";
const PIPE = `M-3000 54${RUN}H3480`;

type Point = readonly [number, number];
/** The middle of the pipe as points a little apart, so that a ball can be put anywhere along it. */
function along(from: number, to: number) {
  const points: Point[] = [[from, 54]];
  const line = (x: number, y: number) => {
    const [a, b] = points.at(-1)!;
    const n = Math.max(1, Math.ceil(Math.hypot(x - a, y - b) / 8));
    for (let i = 1; i <= n; i++) points.push([a + ((x - a) * i) / n, b + ((y - b) * i) / n]);
  };
  // Degrees as on a clock face turned to start at three, clockwise.
  const arc = (x: number, y: number, r: number, a: number, b: number) => {
    const n = Math.ceil((Math.abs(b - a) * Math.PI * r) / 180 / 8);
    for (let i = 1; i <= n; i++) {
      const at = ((a + ((b - a) * i) / n) * Math.PI) / 180;
      points.push([x + Math.cos(at) * r, y + Math.sin(at) * r]);
    }
  };
  line(56, 54);
  arc(56, 86, 32, -90, 0);
  line(88, 230);
  arc(120, 230, 32, 180, 90);
  line(244, 262);
  arc(244, 186, 76, 90, -270);
  line(360, 262);
  arc(360, 230, 32, 90, 0);
  line(392, 174);
  arc(424, 174, 32, 180, 270);
  line(to, 142);
  const far = points.map(() => 0);
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1]!, points[i]!];
    far[i] = far[i - 1]! + Math.hypot(b[0] - a[0], b[1] - a[1]);
  }
  return { points, far, long: far.at(-1)! };
}
const SHOWN = along(0, 480);
const WHOLE = along(-420, 900);
function spot(path: typeof SHOWN, share: number): Point {
  "worklet";
  const want = Math.min(1, Math.max(0, share)) * path.long;
  let lo = 0;
  let hi = path.far.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (path.far[mid]! < want) lo = mid;
    else hi = mid;
  }
  const a = path.points[lo]!;
  const b = path.points[hi]!;
  const p = (want - path.far[lo]!) / (path.far[hi]! - path.far[lo]! || 1);
  return [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
}
/** How far a ball is after each thirty-second of its round: quick downhill, slow over the top. */
const PACE = [
  0, 0.0208, 0.0417, 0.0617, 0.0825, 0.1033, 0.1233, 0.1442, 0.165, 0.185, 0.2058, 0.2267, 0.2475,
  0.2758, 0.3125, 0.3575, 0.4042, 0.45, 0.4883, 0.52, 0.55, 0.5867, 0.63, 0.6767, 0.7225, 0.7617,
  0.7958, 0.83, 0.8642, 0.8983, 0.9325, 0.9667, 1,
];
const STILL = [0.26, 0.33, 0.39, 0.46, 0.52, 0.59, 0.66, 0.72];
const Fill = Animated.createAnimatedComponent(Path);

function Ball({
  path,
  unit,
  left,
  size,
  color,
  clock,
  ahead,
  pace,
}: {
  path: typeof SHOWN;
  unit: number;
  /** Where the drawing begins, in its own measure. */
  left: number;
  size: number;
  color: string;
  clock: SharedValue<number>;
  ahead: number;
  /** Goes by the pace of the loop, and not straight by the clock. */
  pace: boolean;
}) {
  const moved = useAnimatedStyle(() => {
    let share = clock.get();
    if (pace) {
      const p = ((share + ahead) % 1) * 32;
      const i = Math.floor(p);
      share = PACE[i]! + (PACE[i + 1]! - PACE[i]!) * (p - i);
    }
    const [x, y] = spot(path, share);
    return {
      transform: [
        { translateX: (x - left) * unit - size / 2 },
        { translateY: y * unit - size / 2 },
      ],
    };
  });
  return (
    <Animated.View
      style={[
        {
          position: "absolute",
          top: 0,
          left: 0,
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
        },
        moved,
      ]}
    />
  );
}
/** A ball that stands where it is put. */
const Fixed = ({ at, ...dot }: { at: Point; size: number; color: string }) => (
  <View
    style={{
      position: "absolute",
      left: at[0] - dot.size / 2,
      top: at[1] - dot.size / 2,
      width: dot.size,
      height: dot.size,
      borderRadius: dot.size / 2,
      backgroundColor: dot.color,
    }}
  />
);

/** Balls roll through a pipe with a loop in it, quick downhill and slow over the top. */
export function LoadingLoop({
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
  const wide = Math.max(0, Math.min(room.width, room.height * 0.88, 860));
  const unit = wide / 480 || 1;
  // The pipe comes in at one side of the screen and leaves at the other.
  const span = Math.max(480, room.width / unit);
  const left = (480 - span) / 2;
  const clock = useRounds(7000, !known);
  const full = useFollows(part);
  const filled = useAnimatedProps(() => ({
    strokeDashoffset: (1 - full.get()) * SHOWN.long,
  }));
  const steel = mix(t.colors.mutedForeground, 0.48, t.colors.background);
  const low = mix(t.colors.mutedForeground, 0.68, t.colors.background);
  const colours = [YELLOW, t.colors.primary, t.colors.success];
  const high = 320 * unit;
  const screen = { width: span * unit, height: high };
  return (
    <LoadingGround {...props}>
      <View
        onLayout={onLayout}
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          gap: Math.min(36, room.height * 0.05),
          direction: "ltr",
        }}
      >
        <View style={screen}>
          <Svg {...screen} viewBox={`${left} 0 ${span} 320`} fill="none">
            <Path d={PIPE} stroke={low} strokeWidth={36} transform="translate(0 4)" />
            <Path d={PIPE} stroke={steel} strokeWidth={36} />
            <Path d={PIPE} stroke={t.colors.background} strokeWidth={24} />
            {known && (
              <>
                <Path d="M-3000 54H0" stroke={t.colors.primary} strokeWidth={24} />
                <Fill
                  d={`M0 54${RUN}`}
                  stroke={t.colors.primary}
                  strokeWidth={24}
                  strokeDasharray={[SHOWN.long, SHOWN.long]}
                  animatedProps={filled}
                />
                {done && <Path d="M430 142H3480" stroke={t.colors.primary} strokeWidth={24} />}
              </>
            )}
            {[
              [14, 27, 12, 54],
              [61, 152, 54, 12],
              [174, 235, 12, 54],
              [302, 235, 12, 54],
              [365, 196, 54, 12],
              [454, 115, 12, 54],
            ].map(([x, y, width, height]) => (
              <Rect key={`${x} ${y}`} {...{ x, y, width, height }} rx={3.5} fill={low} />
            ))}
          </Svg>
          {known
            ? !done && (
                <Ball
                  key="lead"
                  path={SHOWN}
                  unit={unit}
                  left={left}
                  size={24.6 * unit}
                  color={YELLOW}
                  clock={full}
                  ahead={0}
                  pace={false}
                />
              )
            : t.still
              ? STILL.map((share, i) => {
                  const [x, y] = spot(WHOLE, share);
                  return (
                    <Fixed
                      key={share}
                      at={[(x - left) * unit, y * unit]}
                      size={21 * unit}
                      color={colours[i % 3]!}
                    />
                  );
                })
              : STILL.map((share, i) => (
                  <Ball
                    key={share}
                    path={WHOLE}
                    unit={unit}
                    left={left}
                    size={21 * unit}
                    color={colours[i % 3]!}
                    clock={clock}
                    ahead={i / 8}
                    pace
                  />
                ))}
          <View
            style={{
              position: "absolute",
              left: (221.8 - left) * unit,
              top: 163.8 * unit,
              width: 44.2 * unit,
              height: 44.2 * unit,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {logo}
          </View>
        </View>
        <View style={{ alignItems: "center", gap: 6, paddingHorizontal: 24 }}>
          {name && (
            <Text style={letters(t, { role: "title", size: 24, weight: "800", lead: 1.2 })}>
              {name}
            </Text>
          )}
          <Text style={letters(t, { size: 16, ink: "mutedForeground", lead: 1.5 })}>{label}</Text>
          <Text
            style={[
              letters(t, { role: "title", size: 28, weight: "800", lead: 1.1 }),
              DIGITS,
              { opacity: known ? 1 : 0 },
            ]}
          >
            {Math.round((part ?? 0) * 100)}%
          </Text>
        </View>
      </View>
    </LoadingGround>
  );
}
