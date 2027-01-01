/** What the machine controls share: the way a scale is read out and stepped, and words that fade in. */
import type { AccessibilityActionEvent, StyleProp, TextStyle } from "react-native";
import Animated from "react-native-reanimated";
import { snap } from "@/registry/paradise/lib/spring";
import { type Theme, web } from "@/registry/paradise/lib/theme";

export const clamp = (n: number, min: number, max: number) => {
  "worklet";
  return Math.max(min, Math.min(max, n));
};
/** From one angle to another the short way round, in degrees. */
export const turned = (a: number, b: number) => ((b - a + 540) % 360) - 180;
/** The line round what a keyboard is on, in a browser. */
export const focusRing = (t: Theme) => web({ outlineColor: t.colors.ring, outlineOffset: 3 });

type Key = { key: string; preventDefault: () => void };
/** What a screen reader and the keys of a browser need to read and step a value on a scale. */
export function adjustable({
  label,
  value,
  min,
  max,
  step = 1,
  page = step * 5,
  text,
  disabled = false,
  set,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  page?: number;
  /** The value in words. */
  text?: string;
  disabled?: boolean;
  set: (value: number) => void;
}) {
  const go = (to: number) => {
    if (!disabled) set(snap(to, min, max, step));
  };
  return {
    accessible: true,
    accessibilityRole: "adjustable" as const,
    accessibilityLabel: label,
    "aria-valuemin": min,
    "aria-valuemax": max,
    "aria-valuenow": value,
    "aria-valuetext": text,
    "aria-disabled": disabled || undefined,
    accessibilityActions: [{ name: "increment" }, { name: "decrement" }],
    onAccessibilityAction: (e: AccessibilityActionEvent) =>
      go(value + (e.nativeEvent.actionName === "increment" ? step : -step)),
    ...web({
      role: "slider",
      tabIndex: disabled ? -1 : 0,
      onKeyDown: (e: Key) => {
        const to = {
          ArrowUp: value + step,
          ArrowRight: value + step,
          ArrowDown: value - step,
          ArrowLeft: value - step,
          PageUp: value + page,
          PageDown: value - page,
          Home: min,
          End: max,
        }[e.key];
        if (to === undefined) return;
        e.preventDefault();
        go(to);
      },
    }),
  };
}
const IN = { from: { opacity: 0 }, to: { opacity: 1 } };
/** Words that fade in when they change. */
export function Fade({
  children,
  still,
  style,
  numberOfLines,
}: {
  children: string;
  still: boolean;
  style?: StyleProp<TextStyle>;
  numberOfLines?: number;
}) {
  return (
    <Animated.Text
      key={children}
      numberOfLines={numberOfLines}
      maxFontSizeMultiplier={1.5}
      style={[
        style,
        still ? null : { animationName: IN, animationDuration: 160, animationFillMode: "both" },
      ]}
    >
      {children}
    </Animated.Text>
  );
}
