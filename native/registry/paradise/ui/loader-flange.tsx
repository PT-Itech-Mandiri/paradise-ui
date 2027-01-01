import { StyleSheet } from "react-native";
import Animated from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";
import { type Drawn, Loader, type LoaderProps } from "@/registry/paradise/ui/spinner";

const FLANGE =
  "M47 0L47 0A47 47 0 0 1-23.5 40.7A47 47 0 0 1-23.5-40.7A47 47 0 0 1 47 0ZM13 0L13 0A13 13 0 0 0-6.5-11.26A13 13 0 0 0-6.5 11.26A13 13 0 0 0 13 0ZM39 0L39 0A9 9 0 0 0 25.5-7.79A9 9 0 0 0 25.5 7.79A9 9 0 0 0 39 0ZM24 25.98L24 25.98A9 9 0 0 0 10.5 18.19A9 9 0 0 0 10.5 33.77A9 9 0 0 0 24 25.98ZM-6 25.98L-6 25.98A9 9 0 0 0-19.5 18.19A9 9 0 0 0-19.5 33.77A9 9 0 0 0-6 25.98ZM-21 0L-21 0A9 9 0 0 0-34.5-7.79A9 9 0 0 0-34.5 7.79A9 9 0 0 0-21 0ZM-6-25.98L-6-25.98A9 9 0 0 0-19.5-33.77A9 9 0 0 0-19.5-18.19A9 9 0 0 0-6-25.98ZM24-25.98L24-25.98A9 9 0 0 0 10.5-33.77A9 9 0 0 0 10.5-18.19A9 9 0 0 0 24-25.98Z";
/** How bright each bolt is at every twelfth of a round. A round is one sixth of a turn, so each takes over from the next. */
const BOLTS = [
  [0, 0.167, 0.882, 1, 1, 1, 0.936, 0.62, 0.141, 0.011, 0, 0, 0],
  [0, 0, 0, 0.046, 0.651, 0.992, 1, 1, 0.977, 0.8, 0.278, 0.04, 0],
  [0, 0, 0, 0, 0, 0.004, 0.286, 0.938, 1, 1, 0.996, 0.903, 0.5],
  [0.5, 0.097, 0.004, 0, 0, 0, 0, 0, 0.092, 0.792, 0.999, 1, 1],
  [1, 0.96, 0.722, 0.2, 0.023, 0, 0, 0, 0, 0, 0.018, 0.46, 0.973],
  [0.973, 1, 1, 0.989, 0.859, 0.38, 0.064, 0, 0, 0, 0, 0, 0],
].map((lights) =>
  Object.fromEntries(lights.map((opacity, i) => [`${((i * 100) / 12).toFixed(2)}%`, { opacity }])),
);
const TURN = {
  from: { transform: [{ rotate: "0deg" }] },
  to: { transform: [{ rotate: "60deg" }] },
};

function Flange({ wide, round, base, lead, still }: Drawn) {
  const moves = still
    ? null
    : ({
        animationDuration: round(1800),
        animationIterationCount: "infinite",
        animationTimingFunction: "linear",
      } as const);
  const area = { width: wide, height: wide, viewBox: "-50 -50 100 100" };
  return (
    <Animated.View style={[{ flex: 1 }, moves && { ...moves, animationName: TURN }]}>
      <Svg {...area}>
        <Path d={FLANGE} fill={base} />
      </Svg>
      {BOLTS.map((lights, i) => (
        <Animated.View
          key={i}
          style={[
            StyleSheet.absoluteFill,
            moves ? { ...moves, animationName: lights } : { opacity: i % 2 ? 0 : 1 },
          ]}
        >
          <Svg {...area}>
            <Circle
              cx={30 * Math.cos((i * Math.PI) / 3)}
              cy={30 * Math.sin((i * Math.PI) / 3)}
              r={9.4}
              fill={lead}
            />
          </Svg>
        </Animated.View>
      ))}
    </Animated.View>
  );
}
/** A flange turning slowly while its bolts light up one after another. */
export function LoaderFlange(props: Omit<LoaderProps, "value">) {
  return (
    <Loader box={[100, 100]} {...props}>
      {(d) => <Flange {...d} />}
    </Loader>
  );
}
