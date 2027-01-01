import * as React from "react";
import { StyleSheet, type StyleProp, View, type ViewStyle } from "react-native";
import Animated from "react-native-reanimated";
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
