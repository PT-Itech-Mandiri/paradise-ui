import * as React from "react";
import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, { cubicBezier } from "react-native-reanimated";
import { mix } from "@/registry/paradise/lib/colour";
import { LoadingGround, type LoadingProps, partOf } from "@/registry/paradise/lib/loading";
import { letters, useTheme } from "@/registry/paradise/lib/theme";

/** Where each step stands on the line, and how far into its round its joint begins. */
const AT = [0.36, 0.58, 0.8] as const;
const AHEAD = [2112, 704, 2496] as const;
const ROUND = 3200;
const JOINT = {
  "0%": { opacity: 0 },
  "8%": { opacity: 1 },
  "38%": { opacity: 1 },
  "62%": { opacity: 0 },
  "100%": { opacity: 0 },
};
const settle = cubicBezier(0.22, 1, 0.36, 1);
const drop = cubicBezier(0.5, 0, 0.75, 0);

/** A line comes down past three steps of the work and into your logo. */
export function LoadingSteps({
  logo,
  steps = ["Signing you in", "Fetching your work", "Opening the page"],
  ...props
}: LoadingProps & {
  /** What is done on the way, at 36, 58 and 80 of 100. */
  steps?: readonly [string, string, string];
}) {
  const t = useTheme();
  const screen = useWindowDimensions();
  const [room, setRoom] = React.useState({ width: screen.width, height: screen.height });
  const { label = "Loading", value, done } = props;
  const part = partOf(value, done);
  const { foreground, background, mutedForeground, primary } = t.colors;
  const rail = mix(foreground, 0.13, background);
  const steel = mix(mutedForeground, 0.48, background);
  const x = Math.max(68, room.width / 2 - 118);
  const long = room.height * 0.76;
  const flow = React.useMemo(
    () => ({
      from: { transform: [{ translateY: -long / 2 }] },
      to: { transform: [{ translateY: 0 }] },
    }),
    [long],
  );
  const soft = (time: number, property: "transform" | "opacity", delay = 0) =>
    ({
      transitionProperty: property,
      transitionDuration: t.still ? 0 : time,
      transitionDelay: t.still ? 0 : delay,
    }) as const;
  return (
    <LoadingGround {...props}>
      <View
        style={{ flex: 1 }}
        onLayout={(e) => {
          const { width, height } = e.nativeEvent.layout;
          setRoom((now) =>
            now.width === width && now.height === height ? now : { width, height },
          );
        }}
      >
        <View
          style={{
            position: "absolute",
            start: x - 4,
            top: 0,
            width: 8,
            height: long,
            overflow: "hidden",
            backgroundColor: rail,
          }}
        >
          {part === null ? (
            <Animated.View
              key={`flows-${long}`}
              style={[
                { height: long * 1.5 },
                t.still
                  ? { transform: [{ translateY: -long * 0.2 }] }
                  : {
                      animationName: flow,
                      animationDuration: ROUND,
                      animationIterationCount: "infinite",
                      animationTimingFunction: "linear",
                    },
              ]}
            >
              {[0, 0.5, 1].map((top) => (
                <View
                  key={top}
                  style={{
                    position: "absolute",
                    top: top * long,
                    width: 8,
                    height: long * 0.19,
                    backgroundColor: primary,
                  }}
                />
              ))}
            </Animated.View>
          ) : (
            <Animated.View
              key="fills"
              style={{
                height: long,
                backgroundColor: primary,
                transform: [{ translateY: (part - 1) * long }],
                ...soft(400, "transform"),
                transitionTimingFunction: settle,
              }}
            />
          )}
        </View>
        {steps.map((step, i) => {
          const at = AT[i] ?? 1;
          const lit = part !== null && part > at;
          return (
            <View
              key={at}
              style={{
                position: "absolute",
                start: x - 17,
                end: 16,
                top: long * at - 24,
                height: 48,
                flexDirection: "row",
                alignItems: "center",
                gap: 24,
              }}
            >
              <View style={{ width: 34, height: 12, borderRadius: 4, backgroundColor: steel }}>
                <Animated.View
                  key={part === null ? "runs" : "known"}
                  style={[
                    StyleSheet.absoluteFill,
                    { borderRadius: 4, backgroundColor: primary },
                    part !== null
                      ? { opacity: lit ? 1 : 0, ...soft(150, "opacity") }
                      : t.still
                        ? { opacity: i === 0 ? 1 : 0 }
                        : {
                            animationName: JOINT,
                            animationDuration: ROUND,
                            animationDelay: -(AHEAD[i] ?? 0),
                            animationIterationCount: "infinite",
                            animationTimingFunction: "linear",
                          },
                  ]}
                />
              </View>
              <Animated.View
                style={{
                  flex: 1,
                  opacity: part === null || lit ? 1 : 0.62,
                  ...soft(300, "opacity"),
                }}
              >
                <Text
                  numberOfLines={2}
                  style={letters(t, {
                    role: "title",
                    size: Math.min(26, Math.max(20, room.height * 0.032)),
                    weight: "700",
                    lead: 1.2,
                  })}
                >
                  {step}
                </Text>
              </Animated.View>
            </View>
          );
        })}
        <View
          style={{
            position: "absolute",
            start: x - 38,
            end: 16,
            top: long - 1,
            flexDirection: "row",
            alignItems: "center",
            gap: 20,
          }}
        >
          <Animated.View
            style={{
              width: 76,
              height: 68,
              alignItems: "center",
              justifyContent: "center",
              transformOrigin: "50% 0%",
              transform: [{ scale: done ? 1.5 : 1 }],
              ...soft(400, "transform", done ? 200 : 0),
              transitionTimingFunction: drop,
            }}
          >
            {logo}
          </Animated.View>
          {part === null ? (
            <Text
              style={[letters(t, { size: 16, ink: "mutedForeground", lead: 1.5 }), { flex: 1 }]}
            >
              {label}
            </Text>
          ) : (
            <Text
              style={[
                letters(t, { role: "title", size: 40, weight: "800", lead: 1.1, track: -0.03 }),
                { fontVariant: ["tabular-nums"] },
              ]}
            >
              {Math.round(part * 100)}%
            </Text>
          )}
        </View>
      </View>
    </LoadingGround>
  );
}
