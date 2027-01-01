import * as React from "react";
import { type StyleProp, Text, View, type ViewStyle } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  type SharedValue,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import { feel } from "@/registry/paradise/lib/feel";
import { adjustable, clamp, focusRing } from "@/registry/paradise/lib/machine";
import {
  capOf,
  DEEP,
  housingOf,
  type Paint,
  paintOf,
  roundOf,
  type Tone,
} from "@/registry/paradise/lib/paint";
import { bounce, snap, SPRINGS } from "@/registry/paradise/lib/spring";
import { letters, moves, useTheme } from "@/registry/paradise/lib/theme";

type Pair = readonly [number, number];
const CAP = 34;

/** A cap in the slot. It follows its value on a spring, leans as it goes and gives under the finger. */
function Cap({
  at,
  down,
  paint,
  way,
  sign,
}: {
  at: SharedValue<number>;
  down: boolean;
  paint: Paint;
  way: number;
  sign: number;
}) {
  const t = useTheme();
  const { still } = t;
  const lean = useSharedValue(0);
  const press = useSharedValue(0);
  React.useEffect(() => {
    press.set(bounce(down ? 1 : 0, down ? SPRINGS.press : SPRINGS.pop, still));
  }, [down, still, press]);
  useAnimatedReaction(
    () => at.get(),
    (now, before) => {
      // By how far it went since the last frame.
      lean.set(
        before === null || still ? 0 : Math.max(-6, Math.min(6, (now - before) * 130 * sign)),
      );
    },
  );
  const body = useAnimatedStyle(() => ({
    transform: [
      { translateX: at.get() * way * sign },
      { translateY: press.get() * 3 },
      { rotate: `${lean.get().toFixed(2)}deg` },
    ],
  }));
  const grip = { position: "absolute", top: 12, bottom: 12, width: 3, borderRadius: 2 } as const;
  return (
    <Animated.View
      style={[
        {
          position: "absolute",
          top: 3,
          start: 0,
          width: CAP,
          height: 46,
          borderRadius: roundOf(t, 0.9, 3, 9),
          transformOrigin: "50% 85%",
          ...capOf(paint, 5),
        },
        body,
      ]}
    >
      {/* The line that points at the scale */}
      <View
        style={{
          position: "absolute",
          top: 7,
          bottom: 7,
          left: CAP / 2 - 1,
          width: 2,
          borderRadius: 1,
          backgroundColor: paint.on,
          opacity: 0.85,
        }}
      />
      <View style={[grip, { left: 6, backgroundColor: paint.wall }]} />
      <View style={[grip, { right: 6, backgroundColor: paint.wall }]} />
    </Animated.View>
  );
}

/**
 * From and to, as two faders in one slot. They cannot pass each other: one pushes the other along. With `counts` the bars
 * above show how much lies in each step, and what is inside the range is darker.
 */
export function RangeFaders({
  label,
  value: given,
  defaultValue,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  counts,
  format = String,
  names = ["From", "To"],
  tone = "navy",
  disabled = false,
  style,
}: {
  label: string;
  value?: Pair;
  defaultValue?: Pair;
  onValueChange?: (value: Pair) => void;
  min?: number;
  max?: number;
  step?: number;
  /** One number for each step, from least to most. */
  counts?: readonly number[];
  format?: (value: number) => string;
  names?: readonly [string, string];
  tone?: Tone;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const { still } = t;
  const [own, setOwn] = React.useState<Pair>(() => defaultValue ?? [min, max]);
  const value = given ?? own;
  const [held, setHeld] = React.useState(-1);
  const [wide, setWide] = React.useState(0);
  const share = (n: number) => (n - min) / (max - min || 1);
  const way = Math.max(0, wide - CAP);
  const sign = t.rtl ? -1 : 1;
  const [a, b] = [share(value[0]), share(value[1])];
  const sa = useSharedValue(a);
  const sb = useSharedValue(b);
  React.useEffect(() => {
    sa.set(bounce(a, SPRINGS.follow, still));
    sb.set(bounce(b, SPRINGS.follow, still));
  }, [a, b, still, sa, sb]);
  const now = React.useRef(value);
  React.useEffect(() => {
    now.current = value;
  });
  /** One end goes to `to`, and takes the other along when it gets in its way. */
  const put = (i: number, to: number) => {
    const [x, y] = now.current;
    const pair: Pair = i === 0 ? [to, Math.max(to, y)] : [Math.min(x, to), to];
    if (pair[0] === x && pair[1] === y) return;
    now.current = pair;
    feel(pair[0] === pair[1] ? "stop" : "tick");
    if (given === undefined) setOwn(pair);
    onValueChange?.(pair);
  };
  /** Where a finger is, as a value. */
  const under = (x: number) => {
    const part = clamp(((t.rtl ? wide - x : x) - CAP / 2) / (way || 1), 0, 1);
    return snap(min + part * (max - min), min, max, step);
  };
  /** The end that a finger at `at` takes. Where both stand on one spot, the side it comes from says which. */
  const nearest = (at: number) => {
    const [x, y] = now.current;
    return at < x || (at - x < y - at && at <= y) ? 0 : 1;
  };
  const grip = React.useRef(0);
  const pan = usePanGesture({
    runOnJS: true,
    enabled: !disabled,
    activeOffsetX: [-4, 4],
    failOffsetY: [-14, 14],
    onActivate: (e) => {
      grip.current = nearest(under(e.x - e.translationX));
      setHeld(grip.current);
      put(grip.current, under(e.x));
    },
    onUpdate: (e) => put(grip.current, under(e.x)),
    onFinalize: () => setHeld(-1),
  });
  const housing = housingOf(t);
  const paint = paintOf(t, tone);
  const band = useAnimatedStyle(() => ({
    start: CAP / 2 + sa.get() * way,
    width: Math.max(0, sb.get() - sa.get()) * way,
  }));
  const most = Math.max(1, ...(counts ?? []));
  const steps = Math.round((max - min) / step);
  const strong = [
    letters(t, { size: 14, weight: "800" }),
    { fontVariant: ["tabular-nums"] },
  ] as const;
  return (
    <View style={[{ width: "100%", maxWidth: 448, opacity: disabled ? 0.5 : 1 }, style]}>
      <View
        aria-hidden
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "baseline",
          gap: 16,
        }}
      >
        <Text style={[letters(t, { size: 14, weight: "700" }), { flexShrink: 1 }]}>{label}</Text>
        <Text style={strong as never}>
          {format(value[0])} to {format(value[1])}
        </Text>
      </View>
      <View
        style={{
          ...housing.plate,
          marginTop: 8,
          paddingHorizontal: 12,
          paddingTop: 12,
          paddingBottom: 10,
          borderRadius: roundOf(t, 1.2, 4, 14),
        }}
      >
        {counts && (
          <View
            aria-hidden
            style={{
              height: 48,
              flexDirection: "row",
              alignItems: "flex-end",
              gap: 1,
              paddingHorizontal: CAP / 2 - 4,
            }}
          >
            {counts.map((n, i) => {
              const v = min + i * step;
              return (
                <Animated.View
                  // oxlint-disable-next-line react/no-array-index-key
                  key={i}
                  style={[
                    {
                      flex: 1,
                      height: `${Math.max(4, (n / most) * 100)}%`,
                      borderTopLeftRadius: 2,
                      borderTopRightRadius: 2,
                      backgroundColor: t.colors.foreground,
                    },
                    moves(t, ["opacity"]),
                    { opacity: v >= value[0] && v <= value[1] ? 0.8 : 0.2 },
                  ]}
                />
              );
            })}
          </View>
        )}
        <GestureDetector gesture={pan} touchAction="pan-y">
          <View
            onLayout={(e) => setWide(e.nativeEvent.layout.width)}
            onStartShouldSetResponder={() => !disabled}
            onResponderRelease={(e) => {
              const at = under(e.nativeEvent.locationX);
              put(nearest(at), at);
            }}
            style={{ height: 56 }}
          >
            <View
              pointerEvents="none"
              style={{
                position: "absolute",
                start: 0,
                end: 0,
                top: 22,
                height: 12,
                borderRadius: 6,
                backgroundColor: housing.slot,
                boxShadow: DEEP,
              }}
            />
            <Animated.View
              pointerEvents="none"
              style={[
                { position: "absolute", top: 25.5, height: 5, backgroundColor: paint.cap },
                band,
              ]}
            />
            {[0, 1].map((i) => (
              <View
                key={i}
                {...adjustable({
                  label: `${label}, ${names[i]?.toLowerCase()}`,
                  value: value[i] ?? min,
                  min,
                  max,
                  step,
                  text: format(value[i] ?? min),
                  disabled,
                  set: (v) => put(i, v),
                })}
                // Where the cap is, for a finger that explores the screen. The track takes the touches.
                pointerEvents="none"
                style={[
                  {
                    position: "absolute",
                    top: 6,
                    width: CAP,
                    height: 44,
                    start: share(value[i] ?? min) * way,
                    zIndex: 1,
                    borderRadius: roundOf(t, 0.9, 3, 9),
                  },
                  focusRing(t),
                ]}
              />
            ))}
            <View pointerEvents="none" style={{ position: "absolute", inset: 0 }}>
              <Cap at={sa} down={held === 0} paint={paint} way={way} sign={sign} />
              <Cap at={sb} down={held === 1} paint={paint} way={way} sign={sign} />
            </View>
          </View>
        </GestureDetector>
        {steps <= 24 && (
          <View
            aria-hidden
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              paddingHorizontal: CAP / 2 - 1,
            }}
          >
            {Array.from({ length: steps + 1 }, (_, i) => (
              <View
                // oxlint-disable-next-line react/no-array-index-key
                key={i}
                style={{ width: 2, height: 6, borderRadius: 1, backgroundColor: housing.dim }}
              />
            ))}
          </View>
        )}
      </View>
    </View>
  );
}
