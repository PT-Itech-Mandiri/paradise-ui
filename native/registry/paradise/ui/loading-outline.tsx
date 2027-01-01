import * as React from "react";
import { Text, View } from "react-native";
import Animated, { useAnimatedProps } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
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
} from "@/registry/paradise/lib/loading";
import { letters, useTheme } from "@/registry/paradise/lib/theme";

/** A nut, until the outline of your logo stands there. */
const NUT =
  "M63.28-43.46L63.28-43.46A12 12 0 0 1 69.28-33.07L69.28 33.07A12 12 0 0 1 63.28 43.46L6 76.54A12 12 0 0 1-6 76.54L-63.28 43.46A12 12 0 0 1-69.28 33.07L-69.28-33.07A12 12 0 0 1-63.28-43.46L-6-76.54A12 12 0 0 1 6-76.54ZM34 0L34 0A34 34 0 0 0-17-29.45A34 34 0 0 0-17 29.45A34 34 0 0 0 34 0Z";
const Line = Animated.createAnimatedComponent(Path);

/** A line runs round the outline of your logo. With a value it draws it, and when the app is ready it is filled. */
export function LoadingOutline({
  outline = NUT,
  name,
  ...props
}: Omit<LoadingProps, "logo"> & {
  /** The outline of your logo as SVG path data, in a square of 160 about 0, 0. */
  outline?: string;
  /** What the app is called. */
  name?: string;
}) {
  const t = useTheme();
  const { label = "Loading", value, done } = props;
  const part = partOf(value, done);
  const known = part !== null;
  const [room, onLayout] = useRoom();
  const wide = Math.max(0, Math.min(room.width * 0.6, room.height * 0.4, 340));
  const at = useRounds(3000, !known, 0.6);
  const full = useFollows(part);
  const leaving = useLeaving(done);
  // How long the outline is. The nut's is a fair guess until it has been measured.
  const [long, setLong] = React.useState(700);
  const measure = React.useRef<{ getTotalLength?: () => number }>(null);
  React.useEffect(() => {
    const length = measure.current?.getTotalLength?.();
    if (length) setLong(length);
  }, [outline]);
  const drawn = useAnimatedProps(() => ({
    strokeDashoffset: (known ? 1 - full.get() : 1 - at.get()) * long,
  }));
  const paint = {
    d: outline,
    fill: "none",
    strokeWidth: 7,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  } as const;
  const words = letters(t, { size: 16, ink: "mutedForeground", lead: 1.5 });
  return (
    <LoadingGround {...props}>
      <View
        onLayout={onLayout}
        style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 30 }}
      >
        <Animated.View style={leaving({ scale: 1.3 }, 400, 200)}>
          <Svg width={wide} height={wide} viewBox="-94 -94 188 188">
            <Path
              ref={measure as never}
              {...paint}
              stroke={mix(t.colors.foreground, 0.13, t.colors.background)}
            />
            <Line
              key={known ? "known" : "idle"}
              {...paint}
              stroke={t.colors.primary}
              strokeDasharray={known ? [long, long] : [long * 0.28, long * 0.72]}
              animatedProps={drawn}
            />
            {done && <Path d={outline} fill={t.colors.primary} fillRule="evenodd" />}
          </Svg>
        </Animated.View>
        <View style={{ alignItems: "center", gap: 8 }}>
          <Text style={[words, { textAlign: "center" }]}>{label}</Text>
          {/* Holds its line, so nothing jumps when a value comes. */}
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
        {name && (
          <Text
            style={[
              letters(t, { role: "title", size: 20, weight: "800", lead: 1.3 }),
              { position: "absolute", bottom: Math.max(28, room.height * 0.06) },
            ]}
          >
            {name}
          </Text>
        )}
      </View>
    </LoadingGround>
  );
}
