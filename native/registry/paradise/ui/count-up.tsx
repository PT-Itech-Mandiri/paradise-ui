import * as React from "react";
import {
  type StyleProp,
  Text,
  type TextStyle,
  useWindowDimensions,
  View,
  type ViewStyle,
} from "react-native";
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { type Colour, letters, useTheme } from "@/registry/paradise/lib/theme";

/**
 * Where the wheel for tens, hundreds and so on stands when the counter shows `value`. Like the wheels of a meter it only goes on
 * while the wheel to its right goes from nine to nought.
 */
export function wheel(value: number, place: number): number {
  "worklet";
  const x = Math.abs(value) / 10 ** place;
  if (!place) return x % 10;
  const whole = Math.floor(x + 1e-9);
  const last = 1 / 10 ** place;
  // Only while everything to its right is at its last step.
  const turn = Math.max(0, (x - whole - (1 - last)) / last);
  return (whole % 10) + Math.min(1, turn);
}
type Part = { type: string; value: string };
/** The engine of an iPhone cannot say what is what in a written number, so it is read from the words. */
function partsOf(value: number, format: Intl.NumberFormat): Part[] {
  if (typeof format.formatToParts === "function") return format.formatToParts(value);
  const text = format.format(value);
  const { locale } = format.resolvedOptions();
  const point = new Intl.NumberFormat(locale).format(1.5).match(/1(\D)5/)?.[1] ?? ".";
  const cut = text.search(new RegExp(`\\${point}\\d`));
  return Array.from(text.matchAll(/\d+|\D/g), ({ 0: piece, index }) => ({
    type: /\d/.test(piece) ? (cut >= 0 && index > cut ? "fraction" : "integer") : "literal",
    value: piece,
  }));
}
/** A number as its signs: digits with the place they have, and what stands between them. */
export function signsOf(value: number, format: Intl.NumberFormat) {
  const parts = partsOf(value, format);
  const whole = parts.filter((p) => p.type === "integer").reduce((n, p) => n + p.value.length, 0);
  const small = parts.find((p) => p.type === "fraction")?.value.length ?? 0;
  let place = whole + small;
  const signs = parts.flatMap(({ type, value: text }) =>
    type === "integer" || type === "fraction"
      ? Array.from(text, (digit) => ({ digit, place: --place }))
      : [{ digit: text, place: -1 }],
  );
  // What the digits say, without what stands between them: 0.83 of something is 83 %.
  const digits = signs.reduce((n, s) => (s.place < 0 ? n : n * 10 + Number(s.digit)), 0);
  return { signs, small, digits };
}
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0];

function Wheel({
  steps,
  place,
  small,
  line,
  text,
}: {
  steps: SharedValue<number>;
  place: number;
  small: number;
  line: number;
  text: TextStyle;
}) {
  // Noughts before the number are not there yet.
  const shown = useAnimatedStyle(() => ({
    opacity: place > small && steps.get() < 10 ** place * (1 - 1 / 10 ** place) ? 0 : 1,
  }));
  const roll = useAnimatedStyle(() => ({
    transform: [{ translateY: -wheel(steps.get(), place) * line }],
  }));
  return (
    <Animated.View style={[{ height: line, overflow: "hidden" }, shown]}>
      <Animated.View style={roll}>
        {DIGITS.map((n, k) => (
          <Text
            // oxlint-disable-next-line react/no-array-index-key
            key={k}
            allowFontScaling={false}
            style={[text, { height: line }]}
          >
            {n}
          </Text>
        ))}
      </Animated.View>
    </Animated.View>
  );
}
function Between({
  steps,
  above,
  text,
  children,
}: {
  steps: SharedValue<number>;
  /** The place that has to be reached before it shows. */
  above?: number;
  text: TextStyle;
  children: string;
}) {
  const shown = useAnimatedStyle(() => ({
    opacity: above !== undefined && steps.get() < 10 ** above ? 0 : 1,
  }));
  return (
    <Animated.View style={shown}>
      <Text allowFontScaling={false} style={text}>
        {children}
      </Text>
    </Animated.View>
  );
}
/**
 * A number on wheels, as on a meter. When it changes every wheel rolls to its new digit, the last one fastest. A screen reader
 * hears the number itself, once. With reduced motion it is simply there.
 */
export function CountUp({
  value,
  from = 0,
  locale = "en",
  format,
  seconds = 1.4,
  onEnd,
  size = 30,
  weight = "800",
  ink = "foreground",
  style,
}: {
  value: number;
  /** Where it begins the first time. */
  from?: number;
  locale?: string;
  /** As for `Intl.NumberFormat`: decimals, a currency, a unit. */
  format?: Intl.NumberFormatOptions;
  /** How long it rolls. */
  seconds?: number;
  onEnd?: () => void;
  /** Size of the letters. It grows with the text size of the phone. */
  size?: number;
  weight?: TextStyle["fontWeight"];
  ink?: Colour;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const { still } = t;
  const { fontScale } = useWindowDimensions();
  const words = JSON.stringify(format ?? null);
  const nf = React.useMemo(
    () => new Intl.NumberFormat(locale, format),
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- an object written in the page is new in every draw
    [locale, words],
  );
  const { signs, small, digits } = signsOf(value, nf);
  // How many steps of the last wheel one of the value is.
  const each = value
    ? digits / Math.abs(value)
    : 10 ** small * (nf.resolvedOptions().style === "percent" ? 100 : 1);
  const now = useSharedValue(still ? value : from);
  const end = React.useRef(onEnd);
  React.useLayoutEffect(() => {
    end.current = onEnd;
  });
  const ended = React.useCallback(() => end.current?.(), []);
  React.useEffect(() => {
    if (still) {
      now.set(value);
      ended();
      return;
    }
    if (now.get() === value) return;
    now.set(
      // Quick at first, and a long soft end on which the last wheels can be read.
      withTiming(
        value,
        { duration: seconds * 1000, easing: Easing.out(Easing.poly(4)) },
        (done) => {
          "worklet";
          if (done) scheduleOnRN(ended);
        },
      ),
    );
  }, [value, still, seconds, now, ended]);
  const steps = useDerivedValue(() => (now.get() === value ? digits : Math.abs(now.get()) * each));
  const font = size * (fontScale || 1);
  const line = Math.round(font * 1.2);
  const text: TextStyle = {
    ...letters(t, { size: font, weight, ink, lead: 1.2 }),
    lineHeight: line,
    fontVariant: ["tabular-nums"],
    textAlign: "center",
  };
  return (
    <View
      accessible
      accessibilityRole="text"
      accessibilityLabel={nf.format(value)}
      // A number reads from left to right in every language.
      style={[{ flexDirection: "row", direction: "ltr" }, style]}
    >
      <View aria-hidden style={{ flexDirection: "row" }}>
        {signs.map(({ digit, place }, i) => {
          if (place >= 0)
            return (
              <Wheel
                key={place}
                steps={steps}
                place={place}
                small={small}
                line={line}
                text={text}
              />
            );
          // A comma shows once there is something before it.
          const next = signs.slice(i + 1).find((s) => s.place >= 0)?.place ?? -1;
          const before = signs.slice(0, i).some((s) => s.place >= 0);
          return (
            <Between
              // oxlint-disable-next-line react/no-array-index-key
              key={`s${i}`}
              steps={steps}
              above={before && next >= small ? next + 1 : undefined}
              text={text}
            >
              {digit}
            </Between>
          );
        })}
      </View>
    </View>
  );
}
