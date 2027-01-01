import { Text, View } from "react-native";
import Animated, { cubicBezier } from "react-native-reanimated";
import { seen } from "@/registry/paradise/lib/colour";
import { LoadingGround, type LoadingProps, partOf } from "@/registry/paradise/lib/loading";
import { letters, useTheme } from "@/registry/paradise/lib/theme";

const RUN = {
  from: { transform: [{ translateX: "-101%" }] },
  to: { transform: [{ translateX: "223%" }] },
} as const;
const CALM = { "0%": { opacity: 0.35 }, "50%": { opacity: 0.8 }, "100%": { opacity: 0.35 } };
const run = cubicBezier(0.45, 0.1, 0.4, 0.95);
const settle = cubicBezier(0.22, 1, 0.36, 1);

/** Your logo and name over one bar that runs, or fills up to a value. */
export function LoadingBar({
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
  const bar = {
    height: "100%",
    borderRadius: t.radius.bar,
    backgroundColor: t.colors.primary,
  } as const;
  return (
    <LoadingGround {...props}>
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 24 }}>
        <View style={{ width: "100%", maxWidth: 300 }}>
          {logo && (
            <View style={{ height: 56, flexDirection: "row", alignItems: "center" }}>{logo}</View>
          )}
          {name && (
            <Text
              style={[
                letters(t, { role: "title", size: 28, weight: "800", lead: 1.21, track: -0.02 }),
                { marginTop: logo ? 20 : 0 },
              ]}
            >
              {name}
            </Text>
          )}
          <View
            style={{
              height: 6,
              marginTop: logo || name ? 22 : 0,
              overflow: "hidden",
              borderRadius: t.radius.bar,
              backgroundColor: seen(t.colors.foreground, 0.13),
              direction: "ltr",
            }}
          >
            {part === null ? (
              <Animated.View
                key="runs"
                style={{
                  ...bar,
                  width: t.still ? "100%" : "45%",
                  animationName: t.still ? CALM : RUN,
                  animationDuration: t.still ? 3000 : 1500,
                  animationIterationCount: "infinite",
                  animationTimingFunction: t.still ? "ease-in-out" : run,
                }}
              />
            ) : (
              <Animated.View
                key="fills"
                style={{
                  ...bar,
                  width: "100%",
                  transform: [{ translateX: `${((part - 1) * 100).toFixed(2)}%` }],
                  transitionProperty: "transform",
                  transitionDuration: t.still ? 0 : 450,
                  transitionTimingFunction: settle,
                }}
              />
            )}
          </View>
          <View style={{ marginTop: 12, flexDirection: "row", gap: 16 }}>
            <Text
              style={[
                letters(t, { size: 14, weight: "500", ink: "mutedForeground", lead: 1.43 }),
                { flex: 1 },
              ]}
            >
              {label}
            </Text>
            {part !== null && (
              <Text
                style={[
                  letters(t, { size: 14, weight: "600", lead: 1.43 }),
                  { fontVariant: ["tabular-nums"] },
                ]}
              >
                {Math.round(part * 100)}%
              </Text>
            )}
          </View>
        </View>
      </View>
    </LoadingGround>
  );
}
