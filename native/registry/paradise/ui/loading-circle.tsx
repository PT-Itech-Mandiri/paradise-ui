import { StyleSheet, Text, View } from "react-native";
import Animated, { Easing, useAnimatedProps, useAnimatedStyle } from "react-native-reanimated";
import Svg, { Circle } from "react-native-svg";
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

const R = 94;
const LONG = 2 * Math.PI * R;
const slow = Easing.bezierFn(0.65, 0, 0.35, 1);
const Arc = Animated.createAnimatedComponent(Circle);
const BADGE = 72;

/** A wide circle round your logo. With a value, the number travels along with its end. */
export function LoadingCircle({ logo, ...props }: LoadingProps) {
  const t = useTheme();
  const { label = "Loading", value, done } = props;
  const part = partOf(value, done);
  const known = part !== null;
  const [room, onLayout] = useRoom();
  const wide = Math.max(0, Math.min(room.width * 0.74, room.height * 0.58, 460));
  const at = useRounds(2800, !known);
  const full = useFollows(part);
  const leaving = useLeaving(done);
  const arc = useAnimatedProps(() => {
    if (known) return { strokeDashoffset: (1 - full.get()) * LONG };
    const p = at.get();
    // It draws itself, rests, and runs empty from the tail.
    const gone = t.still
      ? 0.68
      : p < 0.5
        ? 1 - slow(p / 0.5)
        : p < 0.56
          ? 0
          : -slow((p - 0.56) / 0.44);
    return { strokeDashoffset: gone * LONG };
  });
  const head = useAnimatedStyle(() => ({ transform: [{ rotate: `${full.get() * 360}deg` }] }));
  const upright = useAnimatedStyle(() => ({ transform: [{ rotate: `${-full.get() * 360}deg` }] }));
  const paint = { fill: "none", strokeWidth: 3.2 } as const;
  return (
    <LoadingGround {...props}>
      <View onLayout={onLayout} style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <Animated.View style={[{ width: wide, height: wide }, leaving({ scale: 1.14 }, 500, 100)]}>
          <Svg width={wide} height={wide} viewBox="-100 -100 200 200">
            <Circle r={R} {...paint} stroke={mix(t.colors.foreground, 0.13, t.colors.background)} />
            <Arc
              r={R}
              {...paint}
              stroke={t.colors.primary}
              strokeLinecap="round"
              strokeDasharray={[LONG, LONG]}
              rotation={-90}
              animatedProps={arc}
            />
          </Svg>
          <View
            style={[
              StyleSheet.absoluteFill,
              { alignItems: "center", justifyContent: "center", gap: 18, paddingHorizontal: "18%" },
            ]}
          >
            <View style={{ height: 76, justifyContent: "center" }}>{logo}</View>
            <Text
              style={[
                letters(t, { size: 15, ink: "mutedForeground", lead: 1.5 }),
                { textAlign: "center" },
              ]}
            >
              {label}
            </Text>
          </View>
          {known && (
            <Animated.View style={[StyleSheet.absoluteFill, head]} pointerEvents="none">
              <Animated.View
                style={[
                  upright,
                  {
                    position: "absolute",
                    left: wide / 2 - BADGE / 2,
                    top: wide * 0.03 - BADGE / 2,
                    width: BADGE,
                    height: BADGE,
                    borderRadius: BADGE / 2,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: t.colors.background,
                  },
                ]}
              >
                <Animated.View style={leaving({ opacity: 0 }, 160, 180)}>
                  <Text
                    style={[
                      letters(t, { role: "title", size: 26, weight: "800", lead: 1.1 }),
                      DIGITS,
                    ]}
                  >
                    {Math.round(part * 100)}
                  </Text>
                </Animated.View>
              </Animated.View>
            </Animated.View>
          )}
        </Animated.View>
      </View>
    </LoadingGround>
  );
}
