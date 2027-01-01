import * as React from "react";
import { Text, View } from "react-native";
import Animated from "react-native-reanimated";
import { mix } from "@/registry/paradise/lib/colour";
import {
  DIGITS,
  LoadingGround,
  type LoadingProps,
  partOf,
  useRoom,
} from "@/registry/paradise/lib/loading";
import { letters, useTheme } from "@/registry/paradise/lib/theme";

/** A large number that walks across the screen on the line it fills. */
export function LoadingCount({ logo, ...props }: LoadingProps) {
  const t = useTheme();
  const { label = "Loading", value, done } = props;
  const part = partOf(value, done);
  const [room, onLayout] = useRoom();
  const [number, setNumber] = React.useState(0);
  const side = Math.min(64, Math.max(24, room.width * 0.045));
  const low = Math.max(84, room.height * 0.15);
  const size = Math.max(40, Math.min(room.width * 0.45, room.height * 0.58, 480));
  const word = Math.max(52, Math.min(Math.min(room.width, room.height) * 0.17, 150));
  const dash = room.width * 0.6;
  const flow = React.useMemo(
    () => ({
      from: { transform: [{ translateX: -dash }] },
      to: { transform: [{ translateX: 0 }] },
    }),
    [dash],
  );
  const settle = (property: "transform", ms = 400) =>
    ({
      transitionProperty: property,
      transitionDuration: t.still ? 0 : ms,
      transitionTimingFunction: "ease-out",
    }) as const;
  const title = (s: number, lead: number) =>
    letters(t, { role: "title", size: s, weight: "800", lead, track: -0.04 });
  return (
    <LoadingGround {...props}>
      <View onLayout={onLayout} style={{ flex: 1, direction: "ltr" }}>
        <View style={{ position: "absolute", left: side, top: side, height: 40 }}>{logo}</View>
        {part === null ? (
          <Text
            style={[
              title(word, 0.98),
              { position: "absolute", left: side, right: side, bottom: low + 38 },
            ]}
          >
            {label}
          </Text>
        ) : (
          <Animated.View
            onLayout={(e) => setNumber(e.nativeEvent.layout.width)}
            style={[
              {
                position: "absolute",
                left: side,
                bottom: low + 8,
                transform: [{ translateX: Math.max(0, room.width - side * 2 - number) * part }],
              },
              settle("transform"),
            ]}
          >
            <Text style={[title(size, 0.9), DIGITS]}>{Math.round(part * 100)}</Text>
          </Animated.View>
        )}
        <View
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: low,
            height: 8,
            overflow: "hidden",
            backgroundColor: mix(t.colors.foreground, 0.13, t.colors.background),
          }}
        >
          {part === null ? (
            <Animated.View
              key={`flows-${dash}`}
              style={[
                { width: dash * 3, height: 8 },
                t.still
                  ? { transform: [{ translateX: -dash / 2 }] }
                  : {
                      animationName: flow,
                      animationDuration: 2600,
                      animationIterationCount: "infinite",
                      animationTimingFunction: "linear",
                    },
              ]}
            >
              {[0, 1, 2].map((i) => (
                <View
                  key={i}
                  style={{
                    position: "absolute",
                    left: i * dash,
                    width: room.width * 0.22,
                    height: 8,
                    backgroundColor: t.colors.primary,
                  }}
                />
              ))}
            </Animated.View>
          ) : (
            <Animated.View
              key="fills"
              style={[
                {
                  height: 8,
                  backgroundColor: t.colors.primary,
                  transform: [{ translateX: (part - 1) * room.width }],
                },
                settle("transform"),
              ]}
            />
          )}
        </View>
        {part !== null && (
          <Text
            style={[
              letters(t, { size: 16, ink: "mutedForeground", lead: 1.5 }),
              { position: "absolute", left: side, right: side, top: room.height - low + 18 },
            ]}
          >
            {label}
          </Text>
        )}
      </View>
    </LoadingGround>
  );
}
