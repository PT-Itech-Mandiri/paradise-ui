import * as React from "react";
import {
  StyleSheet,
  type StyleProp,
  useWindowDimensions,
  View,
  type ViewStyle,
} from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { mix } from "@/registry/paradise/lib/colour";
import { useTheme } from "@/registry/paradise/lib/theme";

export type LoadingProps = {
  /** Your logo. It stands in the middle of its place, so give it the size of that. */
  logo?: React.ReactNode;
  /** What is being done. A screen reader says it. */
  label?: string;
  /** How far it is, 0 to 100. Leave it out while nobody knows. */
  value?: number;
  /** The app is ready: the screen fades into it and lets touches through. */
  done?: boolean;
  /** For a part of a page it fills its parent, as it does for the whole app. */
  style?: StyleProp<ViewStyle>;
};
const IN = { from: { opacity: 0 }, to: { opacity: 1 } };
/** How long a finished screen stays before it fades, so that what fills can come to its end. */
const WAIT = 300;
const FADE = 280;
/**
 * The ground of every loading screen. What is on it shows after 150 ms, so an app that opens at once does not flash. When `done`
 * it fades away and then leaves the screen.
 */
export function LoadingGround({
  label = "Loading",
  value,
  done = false,
  style,
  children,
}: Omit<LoadingProps, "logo"> & { children: React.ReactNode }) {
  const t = useTheme();
  const [gone, setGone] = React.useState(false);
  React.useEffect(() => {
    if (!done) return;
    const end = setTimeout(() => setGone(true), t.still ? 0 : WAIT + FADE + 50);
    return () => {
      clearTimeout(end);
      setGone(false);
    };
  }, [done, t.still]);
  if (gone) return null;
  const leaves = (time: number, delay: number) =>
    ({
      opacity: done ? 0 : 1,
      transitionProperty: "opacity",
      transitionDuration: t.still ? 0 : time,
      transitionDelay: done && !t.still ? delay : 0,
      transitionTimingFunction: "ease-out",
    }) as const;
  return (
    <Animated.View
      pointerEvents={done ? "none" : "auto"}
      aria-hidden={done}
      style={[
        StyleSheet.absoluteFill,
        { zIndex: 100, overflow: "hidden", backgroundColor: t.colors.background },
        leaves(FADE, WAIT),
        style,
      ]}
    >
      <View
        accessible={!done}
        accessibilityRole="progressbar"
        accessibilityLabel={label}
        accessibilityLiveRegion="polite"
        {...(value === undefined
          ? { "aria-busy": true }
          : { "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": Math.round(value) })}
        style={{ flex: 1 }}
      >
        <Animated.View style={[{ flex: 1 }, leaves(140, WAIT - 80)]}>
          <Animated.View
            style={{
              flex: 1,
              animationName: IN,
              animationDuration: t.still ? 1 : 250,
              animationDelay: 150,
              animationFillMode: "backwards",
              animationTimingFunction: "ease-out",
            }}
          >
            {children}
          </Animated.View>
        </Animated.View>
      </View>
    </Animated.View>
  );
}
/** From 0 to 1. A screen that is done is full. */
export const partOf = (value: number | undefined, done: boolean | undefined) =>
  done ? 1 : value === undefined ? null : Math.min(1, Math.max(0, value / 100));

/** The paint of a handwheel, the same in light and dark. The yellow of a theme is for letters and charts. */
export const YELLOW = "#f5c400";
export const DIGITS = { fontVariant: ["tabular-nums" as const] };

/** The size of the screen, or of the part of a page it stands in. The window's until it is measured. */
export function useRoom() {
  const window = useWindowDimensions();
  const [room, setRoom] = React.useState({ width: window.width, height: window.height });
  const onLayout = (e: { nativeEvent: { layout: { width: number; height: number } } }) => {
    const { width, height } = e.nativeEvent.layout;
    setRoom((now) => (now.width === width && now.height === height ? now : { width, height }));
  };
  return [room, onLayout] as const;
}
/** From 0 to 1, round after round, while `runs`. It stays at `rest` for a reader who wants less movement. */
export function useRounds(ms: number, runs: boolean, rest = 0) {
  const t = useTheme();
  const at = useSharedValue(rest);
  const moves = runs && !t.still;
  React.useEffect(() => {
    if (!moves) return;
    at.set(0);
    at.set(withRepeat(withTiming(1, { duration: ms, easing: Easing.linear }), -1));
    return () => {
      cancelAnimation(at);
      at.set(rest);
    };
  }, [at, moves, ms, rest]);
  return at;
}
/** Goes smoothly after the value. */
export function useFollows(part: number | null, ms = 400) {
  const t = useTheme();
  const at = useSharedValue(part ?? 0);
  React.useEffect(() => {
    const to = part ?? 0;
    at.set(t.still ? to : withTiming(to, { duration: ms, easing: Easing.out(Easing.cubic) }));
  }, [at, part, ms, t.still]);
  return at;
}
const FLOW = {
  from: { transform: [{ translateX: -45 }] },
  to: { transform: [{ translateX: 112 }] },
};
/** The short bar under a logo: it runs, or fills up to a value. */
export function ShortBar({ part }: { part: number | null }) {
  const t = useTheme();
  const full = { height: "100%", borderRadius: 99, backgroundColor: t.colors.primary } as const;
  return (
    <View
      style={{
        width: 112,
        height: 6,
        overflow: "hidden",
        borderRadius: 99,
        direction: "ltr",
        backgroundColor: mix(t.colors.foreground, 0.13, t.colors.background),
      }}
    >
      {part === null ? (
        <Animated.View
          key="runs"
          style={[
            full,
            { width: "40%" },
            t.still
              ? { transform: [{ translateX: 34 }] }
              : {
                  animationName: FLOW,
                  animationDuration: 1400,
                  animationIterationCount: "infinite",
                  animationTimingFunction: "ease-in-out",
                },
          ]}
        />
      ) : (
        <Animated.View
          key="fills"
          style={[
            full,
            {
              transform: [{ translateX: (part - 1) * 112 }],
              transitionProperty: "transform",
              transitionDuration: t.still ? 0 : 400,
              transitionTimingFunction: "ease-out",
            },
          ]}
        />
      )}
    </View>
  );
}
/** What a screen does as it goes: a transition of its size, place or how much it is seen. */
export function useLeaving(done: boolean | undefined) {
  const t = useTheme();
  return (to: { scale?: number; y?: number; opacity?: number }, ms = 400, wait = 200) => {
    const { scale = 1, y = 0, opacity = 1 } = to;
    return {
      opacity: done ? opacity : 1,
      transform: [{ translateY: done ? y : 0 }, { scale: done ? scale : 1 }],
      transitionProperty: ["transform", "opacity"],
      transitionDuration: t.still ? 0 : ms,
      transitionDelay: t.still || !done ? 0 : wait,
      transitionTimingFunction: "ease-in",
    } as const;
  };
}
