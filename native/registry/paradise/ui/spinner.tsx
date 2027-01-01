import type * as React from "react";
import { type StyleProp, View, type ViewStyle } from "react-native";
import Animated from "react-native-reanimated";
import { IconLoader2 } from "@/registry/paradise/lib/icons";
import { useTheme } from "@/registry/paradise/lib/theme";

const TURN = {
  from: { transform: [{ rotate: "0deg" }] },
  to: { transform: [{ rotate: "360deg" }] },
};
/** For a button, a field or a line of text. A larger place takes one of the loaders. */
export function Spinner({
  label = "Loading",
  color,
  size = 18,
  style,
}: {
  label?: string;
  color?: string;
  size?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      aria-busy
      style={style}
    >
      {/* It says that something is going on, so with less movement it turns slowly instead of standing still. */}
      <Animated.View
        style={{
          width: size,
          height: size,
          animationName: TURN,
          animationDuration: t.still ? "3s" : "1s",
          animationIterationCount: "infinite",
          animationTimingFunction: "linear",
        }}
      >
        <IconLoader2 color={color ?? t.colors.foreground} size={size} />
      </Animated.View>
    </View>
  );
}

const SIZES = { sm: 18, default: 32, lg: 56, xl: 96 } as const;
/** The same for a loader that is longer than high. */
const WIDE = { sm: 56, default: 112, lg: 160, xl: 240 } as const;
export type LoaderProps = {
  /** A word, or how wide it is. */
  size?: keyof typeof SIZES | number;
  /** `text` is one colour, the one of the words around it. `theme` takes the colours of the theme. */
  tone?: "text" | "theme";
  /** With `tone="text"`: another colour than the one of text. */
  color?: string;
  /** 1 as drawn, 2 twice as fast. */
  speed?: number;
  /** How far it is, 0 to 100. Leave it out, or null, while nobody knows. */
  value?: number | null;
  /** What a screen reader says. */
  label?: string;
  style?: StyleProp<ViewStyle>;
};
/** What a loader draws with: its width, how far it is from 0 to 1, how long one round takes, and its two colours. */
export type Drawn = {
  wide: number;
  part: number | null;
  round: (ms: number) => number;
  base: string;
  lead: string;
  /** `tone="theme"`: a drawing with more than two colours takes its own. */
  themed: boolean;
  still: boolean;
};
/** Without movement it stays as drawn and only breathes. */
const CALM = { "0%": { opacity: 1 }, "50%": { opacity: 0.55 }, "100%": { opacity: 1 } };
/** What all loaders share. The drawing and its movement come from `loader-*`. */
export function Loader({
  box,
  size = "default",
  tone = "text",
  color,
  speed = 1,
  value,
  label = "Loading",
  style,
  children,
}: LoaderProps & {
  /** Width and height of the drawing. */
  box: readonly [number, number];
  children: (d: Drawn) => React.ReactNode;
}) {
  const t = useTheme();
  const wide = typeof size === "number" ? size : (box[0] > box[1] ? WIDE : SIZES)[size];
  const known = typeof value === "number" ? Math.min(100, Math.max(0, value)) : null;
  const text = color ?? t.colors.foreground;
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      {...(known === null
        ? { "aria-busy": true }
        : { "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": Math.round(known) })}
      // It turns the same way in every language.
      style={[{ width: wide, height: (wide * box[1]) / box[0], direction: "ltr" }, style]}
    >
      <Animated.View
        style={[
          { flex: 1 },
          t.still && known === null
            ? { animationName: CALM, animationDuration: "3s", animationIterationCount: "infinite" }
            : null,
        ]}
      >
        {children({
          wide,
          part: known === null ? null : known / 100,
          round: (ms) => ms / speed,
          base: tone === "theme" ? t.colors.mutedForeground : text,
          lead: tone === "theme" ? t.colors.primary : text,
          themed: tone === "theme",
          still: t.still,
        })}
      </Animated.View>
    </View>
  );
}
