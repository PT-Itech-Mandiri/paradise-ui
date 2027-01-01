import * as React from "react";
import { type StyleProp, Text, View, type ViewStyle } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import Svg, { Circle, Ellipse, G, Line, Path, Rect } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";
import { useKept } from "@/registry/paradise/lib/children";
import { feel } from "@/registry/paradise/lib/feel";
import { housingOf, type Paint, paintOf } from "@/registry/paradise/lib/paint";
import { bounce, snap } from "@/registry/paradise/lib/spring";
import { letters, useTheme, web } from "@/registry/paradise/lib/theme";

const SIZE = 176;
const SWEEP = 270;
const CLICK = { stiffness: 900, damping: 30 };
const rad = (deg: number) => ((deg - 90) * Math.PI) / 180;
/** Turned from `a` to `b` the short way, in degrees. */
export function turned(a: number, b: number) {
  "worklet";
  return ((b - a + 540) % 360) - 180;
}
/** The rim of a cast handwheel, with a hollow for each finger. */
function rimOf(n: number, r: number, deep: number) {
  const at = (k: number, d: number) =>
    `${(Math.cos((k / n) * 2 * Math.PI) * d).toFixed(2)} ${(Math.sin((k / n) * 2 * Math.PI) * d).toFixed(2)}`;
  const part = Array.from(
    { length: n },
    (_, i) =>
      `A${r} ${r} 0 0 1 ${at(i + 0.36, r)}Q${at(i + 0.44, r - deep * 0.35)} ${at(i + 0.5, r - deep)}Q${at(i + 0.56, r - deep * 0.35)} ${at(i + 0.64, r)}A${r} ${r} 0 0 1 ${at(i + 1, r)}`,
  );
  return `M${at(0, r)}${part.join("")}Z`;
}
const INNER = 47;
/** The rim with the five windows between it, the spokes and the hub left open. */
const RIM = `${rimOf(5, 63, 4.5)}M${INNER} 0A${INNER} ${INNER} 0 1 0 ${-INNER} 0A${INNER} ${INNER} 0 1 0 ${INNER} 0Z`;
/** Just inside the edge, where the light catches it. */
const EDGE = rimOf(5, 62.4, 4.5);
const SPOKES = [0, 72, 144, 216, 288];
const Shape = ({ fill }: { fill: string }) => (
  <>
    <Path d={RIM} fill={fill} fillRule="evenodd" />
    <Circle r={35} fill={fill} />
    {SPOKES.map((deg) => (
      <Rect
        key={deg}
        x={-5}
        y={-50}
        width={10}
        height={20}
        fill={fill}
        transform={`rotate(${deg})`}
      />
    ))}
  </>
);
const VIEW = "-100 -100 200 200";
const layer = { position: "absolute", width: SIZE, height: SIZE } as const;
/** What turns never changes, so it is drawn once. */
const Wheel = React.memo(function Wheel({ paint }: { paint: Paint }) {
  return (
    <Svg width={SIZE} height={SIZE} viewBox={VIEW}>
      <Shape fill={paint.cap} />
      <Circle r={47.5} fill="none" stroke={paint.dim} strokeWidth={3} />
      <Path d={EDGE} fill="none" stroke={paint.rim} strokeWidth={1.2} />
      {/* The mark that points at the scale */}
      <Path d="M-3.2 -60.5h6.4v11a3.2 3.2 0 0 1 -6.4 0z" fill={paint.on} />
    </Svg>
  );
});
/** A cast handwheel on a flange. It holds back before each notch and drops into the next, and it knocks at both ends. */
export function RatchetDial({
  label,
  value: given,
  defaultValue = 3,
  onValueChange,
  min = 0,
  max = 10,
  step = 1,
  unit,
  tone = "red",
  disabled = false,
  style,
}: {
  label: string;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  tone?: "red" | "navy" | "yellow" | "teal";
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const { still } = t;
  const [value, keep] = useKept(given, defaultValue, onValueChange);
  const notches = Math.round((max - min) / step);
  const one = SWEEP / notches;
  const angle = (v: number) => {
    "worklet";
    return ((v - min) / (max - min)) * SWEEP - SWEEP / 2;
  };
  const at = useSharedValue(angle(value));
  const held = useSharedValue(false);
  const now = useSharedValue(value);
  const last = useSharedValue(0);
  const sum = useSharedValue(0);
  React.useEffect(() => {
    now.set(value);
    if (!held.get())
      at.set(bounce(((value - min) / (max - min)) * SWEEP - SWEEP / 2, CLICK, still));
  }, [value, min, max, still, now, held, at]);
  const set = (next: number) => {
    if (next === value) return;
    feel(next === min || next === max ? "stop" : "tick");
    keep(next);
  };
  const pan = usePanGesture({
    enabled: !disabled,
    minDistance: 0,
    onBegin: (e) => {
      "worklet";
      last.set((Math.atan2(e.y - SIZE / 2, e.x - SIZE / 2) * 180) / Math.PI);
      sum.set(angle(now.get()));
    },
    onActivate: () => {
      "worklet";
      held.set(true);
    },
    onUpdate: (e) => {
      "worklet";
      const point = (Math.atan2(e.y - SIZE / 2, e.x - SIZE / 2) * 180) / Math.PI;
      const next = sum.get() + turned(last.get(), point);
      sum.set(Math.max(-SWEEP / 2 - one * 0.6, Math.min(SWEEP / 2 + one * 0.6, next)));
      last.set(point);
      const to = snap(((sum.get() + SWEEP / 2) / SWEEP) * (max - min) + min, min, max, step);
      if (to !== now.get()) {
        now.set(to);
        scheduleOnRN(set, to);
      }
      const rest = angle(to);
      at.set(bounce(rest + (sum.get() - rest) * 0.34, CLICK, still));
    },
    onFinalize: () => {
      "worklet";
      held.set(false);
      at.set(bounce(angle(now.get()), CLICK, still));
    },
  });
  const turn = useAnimatedStyle(() => ({ transform: [{ rotate: `${at.get().toFixed(2)}deg` }] }));
  const housing = housingOf(t);
  const paint = React.useMemo(() => paintOf(t, tone), [t, tone]);
  const go = (by: number) => set(snap(value + by * step, min, max, step));
  // A hundred units of the drawing are half of its size.
  const unitOf = SIZE / 200;
  return (
    <GestureDetector gesture={pan} touchAction="none">
      <View
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        aria-valuenow={value}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuetext={unit ? `${value} ${unit}` : undefined}
        aria-disabled={disabled || undefined}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(e) =>
          !disabled && go(e.nativeEvent.actionName === "increment" ? 1 : -1)
        }
        {...web({
          role: "slider",
          tabIndex: disabled ? -1 : 0,
          onKeyDown: (e: { key: string; preventDefault: () => void }) => {
            const by = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
            if (by === undefined || disabled) return;
            e.preventDefault();
            go(by);
          },
        })}
        style={[
          { width: SIZE, height: SIZE, borderRadius: SIZE, opacity: disabled ? 0.5 : 1 },
          web({
            outlineColor: t.colors.ring,
            outlineOffset: 3,
            userSelect: "none",
            cursor: "grab",
          }),
          style,
        ]}
      >
        <View style={layer}>
          <Svg width={SIZE} height={SIZE} viewBox={VIEW}>
            {/* The flange it stands on, and the well under the wheel */}
            <Circle cy={5} r={92} fill="#000" opacity={0.16} />
            <Circle cy={2} r={92} fill={housing.dim} />
            <Circle cy={-1} r={91} fill={housing.body} />
            <Circle r={56} fill={housing.tray} />
            <Path d="M-56 0a56 56 0 0 1 112 0a56 52 0 0 0 -112 0z" fill="#000" opacity={0.16} />
            {Array.from({ length: notches + 1 }, (_, i) => {
              const a = rad(-SWEEP / 2 + i * one);
              const v = min + i * step;
              const long = notches <= 12 || i % 5 === 0;
              const from = long ? 68.5 : 71;
              return (
                <Line
                  key={v}
                  x1={Math.cos(a) * from}
                  y1={Math.sin(a) * from - 1}
                  x2={Math.cos(a) * 77}
                  y2={Math.sin(a) * 77 - 1}
                  strokeWidth={long ? 4.4 : 3}
                  strokeLinecap="round"
                  stroke={v <= value ? t.colors.foreground : housing.dim}
                />
              );
            })}
            <Ellipse cy={13} rx={60} ry={58} fill="#000" opacity={0.2} />
          </Svg>
        </View>
        <Animated.View style={[layer, { top: 7 * unitOf }, turn]}>
          <Svg width={SIZE} height={SIZE} viewBox={VIEW}>
            <Shape fill={paint.wall} />
          </Svg>
        </Animated.View>
        <Animated.View style={[layer, { top: -3 * unitOf }, turn]}>
          <Wheel paint={paint} />
        </Animated.View>
        <View style={[layer, { top: -3 * unitOf }]}>
          <Svg width={SIZE} height={SIZE} viewBox={VIEW}>
            <G>
              {/* The hub, which stands still with the value on it */}
              <Circle cy={2} r={34} fill={paint.foot} />
              <Circle r={33} fill={t.colors.card} />
              <Path
                d="M-33 0a33 33 0 0 0 66 0a33 30.5 0 0 1 -66 0z"
                fill={t.colors.foreground}
                opacity={0.12}
              />
            </G>
          </Svg>
        </View>
        <View
          pointerEvents="none"
          style={[layer, { top: -4, alignItems: "center", justifyContent: "center" }]}
        >
          <Text
            // The hub does not grow, so what is on it does not either. A screen reader says it too.
            allowFontScaling={false}
            style={[
              letters(t, { size: 24.8, weight: "800", ink: "cardForeground", lead: 1.05 }),
              { fontVariant: ["tabular-nums"] },
            ]}
          >
            {value}
          </Text>
          {unit && (
            <Text
              allowFontScaling={false}
              style={letters(t, { size: 11, weight: "700", ink: "mutedForeground", lead: 1.1 })}
            >
              {unit}
            </Text>
          )}
        </View>
      </View>
    </GestureDetector>
  );
}
