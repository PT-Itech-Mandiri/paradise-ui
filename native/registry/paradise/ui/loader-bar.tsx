import { View } from "react-native";
import Animated, { cubicBezier } from "react-native-reanimated";
import { seen } from "@/registry/paradise/lib/colour";
import { type Drawn, Loader, type LoaderProps } from "@/registry/paradise/ui/spinner";

const RUN = {
  from: { transform: [{ translateX: "-100%" }] },
  to: { transform: [{ translateX: "100%" }] },
} as const;
const slow = cubicBezier(0.65, 0, 0.35, 1);
const settle = cubicBezier(0.22, 1, 0.36, 1);

function Bar({ wide, part, round, base, lead, still }: Drawn) {
  const u = wide / 100;
  const end = { width: 6 * u, height: 22 * u, borderRadius: 2 * u, backgroundColor: base };
  // Without movement it is as drawn: two parts of three are full.
  const full = part ?? (still ? 0.634 : null);
  return (
    <View style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: 3 * u }}>
      <View style={end} />
      <View
        style={{
          flex: 1,
          height: 14 * u,
          overflow: "hidden",
          borderRadius: 2 * u,
          backgroundColor: seen(base, 0.28),
        }}
      >
        {full === null ? (
          <Animated.View
            key="runs"
            style={{
              flex: 1,
              backgroundColor: lead,
              animationName: RUN,
              animationDuration: round(1600),
              animationIterationCount: "infinite",
              animationTimingFunction: slow,
            }}
          />
        ) : (
          <Animated.View
            key="fills"
            style={{
              flex: 1,
              backgroundColor: lead,
              transform: [{ translateX: `${((full - 1) * 100).toFixed(2)}%` }],
              transitionProperty: "transform",
              transitionDuration: still ? 0 : 400,
              transitionTimingFunction: settle,
            }}
          />
        )}
      </View>
      <View style={end} />
    </View>
  );
}
/** A length of pipe with flow in it, or one that fills up to a value. */
export function LoaderBar(props: LoaderProps) {
  return (
    <Loader box={[100, 22]} {...props}>
      {(d) => <Bar {...d} />}
    </Loader>
  );
}
