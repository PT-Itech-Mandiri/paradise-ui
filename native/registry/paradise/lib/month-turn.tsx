import * as React from "react";
import type { StyleProp, ViewStyle } from "react-native";
import Animated from "react-native-reanimated";
import { useTheme } from "@/registry/paradise/lib/theme";

/** The next month comes in from the far side, the one before from the near side. `on` is the month as a number. */
export function MonthTurn({
  on,
  children,
  style,
}: {
  on: number;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const [last, setLast] = React.useState({ on, way: 0 });
  if (last.on !== on) setLast({ on, way: on > last.on ? 1 : -1 });
  const from = last.way * (t.rtl ? -24 : 24);
  return (
    <Animated.View
      key={on}
      style={[
        style,
        last.way !== 0 &&
          !t.still && {
            animationName: {
              from: { opacity: 0, transform: [{ translateX: from }] },
              to: { opacity: 1, transform: [{ translateX: 0 }] },
            },
            animationDuration: t.time.pop,
            animationTimingFunction: t.ease,
          },
      ]}
    >
      {children}
    </Animated.View>
  );
}
