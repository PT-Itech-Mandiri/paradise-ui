import * as React from "react";
import { type StyleProp, StyleSheet, Text, View, type ViewStyle } from "react-native";
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import { useKept } from "@/registry/paradise/lib/children";
import { feel } from "@/registry/paradise/lib/feel";
import { IconMinus, IconPlus } from "@/registry/paradise/lib/icons";
import { housingOf, roundOf, type Tone } from "@/registry/paradise/lib/paint";
import { DrumShade } from "@/registry/paradise/lib/shade";
import { bounce, SPRINGS } from "@/registry/paradise/lib/spring";
import { letters, useTheme, web } from "@/registry/paradise/lib/theme";
import { PushButton } from "@/registry/paradise/ui/push-button";

const HEIGHT = 40;
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
/** Where the next turn ends: the nearest place that shows the digit, in the way the number goes. */
export function nextTurn(at: number, digit: number, up: boolean) {
  const from = Math.round(at);
  const now = ((from % 10) + 10) % 10;
  const way = (digit - now + 10) % 10;
  return from + (up ? way : way && way - 10);
}
function Digit({ n, at }: { n: number; at: SharedValue<number> }) {
  const t = useTheme();
  const place = useAnimatedStyle(() => {
    // At its shortest way from the middle, so the wheel has no end.
    const off = ((((n - at.get()) % 10) + 15) % 10) - 5;
    return {
      opacity: Math.abs(off) < 1.2 ? 1 : 0,
      transform: [{ translateY: off * HEIGHT }],
    };
  });
  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, { alignItems: "center", justifyContent: "center" }, place]}
    >
      <Text
        // The wheel does not grow, so its digits do not either.
        allowFontScaling={false}
        style={[
          letters(t, { size: 24, weight: "800", lead: 1 }),
          { color: "#f3eee4", fontVariant: ["tabular-nums"] },
        ]}
      >
        {n}
      </Text>
    </Animated.View>
  );
}
/** One wheel of a counter, 0 to 9 round and round. */
function Wheel({ digit, up, last }: { digit: number; up: boolean; last: boolean }) {
  const { still } = useTheme();
  const at = useSharedValue(digit);
  const target = React.useRef(digit);
  React.useEffect(() => {
    const to = nextTurn(target.current, digit, up);
    if (to === target.current) return;
    target.current = to;
    at.set(bounce(to, SPRINGS.roll, still));
  }, [digit, up, still, at]);
  return (
    <View
      style={{
        width: 28,
        height: HEIGHT,
        overflow: "hidden",
        borderRightWidth: last ? 0 : 2,
        borderColor: "rgba(0, 0, 0, 0.7)",
      }}
    >
      {DIGITS.map((n) => (
        <Digit key={n} n={n} at={at} />
      ))}
    </View>
  );
}
/** A counter like the one on a water meter. Hold a button and it runs, faster the longer it is held. */
export function RollStepper({
  label,
  value: given,
  defaultValue = 1,
  onValueChange,
  min = 0,
  max = 999,
  tone = "navy",
  style,
}: {
  label: string;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  tone?: Tone;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const [value, keep] = useKept(given, defaultValue, onValueChange);
  const latest = React.useRef(value);
  React.useLayoutEffect(() => {
    latest.current = value;
  });
  const [up, setUp] = React.useState(true);
  const set = (to: number) => {
    const next = Math.max(min, Math.min(max, to));
    if (next === latest.current) return;
    setUp(next > latest.current);
    latest.current = next;
    feel(next === min || next === max ? "stop" : "tick");
    keep(next);
  };
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  const ran = React.useRef(false);
  const stop = () => clearTimeout(timer.current);
  React.useEffect(() => stop, []);
  const run = (by: number) => {
    ran.current = false;
    let wait = 380;
    const go = () => {
      ran.current = true;
      set(latest.current + by);
      wait = Math.max(45, wait * 0.8);
      timer.current = setTimeout(go, wait);
    };
    stop();
    timer.current = setTimeout(go, wait);
  };
  const button = (by: number, name: string, icon: React.ReactNode, off: boolean) => (
    <PushButton
      square
      tone={tone}
      accessibilityLabel={name}
      disabled={off}
      onPressIn={() => run(by)}
      onPressOut={stop}
      onLongPress={() => {}}
      onPress={() => {
        if (!ran.current) set(latest.current + by);
        ran.current = false;
      }}
    >
      {icon}
    </PushButton>
  );
  const digits = String(value).padStart(String(max).length, "0").split("");
  const round = roundOf(t, 0.7, 3, 8);
  return (
    <View
      style={[
        // A number is read from the left in every language.
        {
          direction: "ltr",
          flexDirection: "row",
          alignItems: "center",
          alignSelf: "flex-start",
          gap: 10,
        },
        style,
      ]}
    >
      {button(-1, `Less ${label}`, <IconMinus strokeWidth={3.4} />, value <= min)}
      <View
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        aria-valuenow={value}
        aria-valuemin={min}
        aria-valuemax={max}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(e) =>
          set(latest.current + (e.nativeEvent.actionName === "increment" ? 1 : -1))
        }
        {...web({ role: "spinbutton" })}
        style={{
          ...housingOf(t).plate,
          padding: 5,
          paddingBottom: 7,
          borderRadius: roundOf(t, 1.1, 5, 13),
        }}
      >
        <View
          style={{
            flexDirection: "row",
            overflow: "hidden",
            borderRadius: round,
            backgroundColor: "#1b1a1c",
          }}
        >
          {digits.map((d, i) => (
            <Wheel
              key={digits.length - i}
              digit={Number(d)}
              up={up}
              last={i === digits.length - 1}
            />
          ))}
          <DrumShade top={0.62} foot={0.5} from={0.32} to={0.72} />
          <View
            pointerEvents="none"
            style={[
              StyleSheet.absoluteFill,
              { borderRadius: round, boxShadow: "inset 0px 2px 3px 0px rgba(0, 0, 0, 0.6)" },
            ]}
          />
        </View>
      </View>
      {button(1, `More ${label}`, <IconPlus strokeWidth={3.4} />, value >= max)}
    </View>
  );
}
