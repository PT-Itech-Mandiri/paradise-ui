import * as React from "react";
import { type StyleProp, StyleSheet, Text, View, type ViewStyle } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import Svg, { Circle, G, Line, Path, Rect, Text as SvgText } from "react-native-svg";
import { feel } from "@/registry/paradise/lib/feel";
import { adjustable, clamp, focusRing } from "@/registry/paradise/lib/machine";
import { housingOf } from "@/registry/paradise/lib/paint";
import { bounce, snap, SPRINGS } from "@/registry/paradise/lib/spring";
import { letters, useTheme, web } from "@/registry/paradise/lib/theme";

const SIZE = 192;
const START = -135;
const SWEEP = 270;
const VIEW = "-100 -100 200 200";
const polar = (deg: number, r: number) => {
  const rad = ((deg - 90) * Math.PI) / 180;
  return [Math.cos(rad) * r, Math.sin(rad) * r] as const;
};
const arc = (from: number, to: number, r: number) => {
  const [x1, y1] = polar(from, r);
  const [x2, y2] = polar(to, r);
  const large = to - from > 180 ? 1 : 0;
  return `M${x1.toFixed(2)} ${y1.toFixed(2)}A${r} ${r} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
};

/**
 * A round gauge with a needle on a spring: it swings to the value and settles, as a real one does when the line opens.
 * Drag it, or set `interactive` to false and it only shows.
 */
export function PressureGauge({
  label,
  value: given,
  defaultValue = 6.5,
  onValueChange,
  min = 0,
  max = 12,
  step = 0.5,
  unit = "bar",
  interactive = true,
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
  interactive?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const { still } = t;
  const [own, setOwn] = React.useState(defaultValue);
  const value = clamp(given ?? own, min, max);
  const ratio = (value - min) / (max - min || 1);
  const deg = useSharedValue(START + ratio * SWEEP);
  React.useEffect(() => {
    deg.set(bounce(START + ratio * SWEEP, SPRINGS.pop, still));
  }, [ratio, still, deg]);
  const last = React.useRef(value);
  React.useEffect(() => {
    last.current = value;
  }, [value]);
  const set = (next: number) => {
    if (next === last.current) return;
    last.current = next;
    feel(next === min || next === max ? "stop" : "tick");
    if (given === undefined) setOwn(next);
    onValueChange?.(next);
  };
  const point = (x: number, y: number) => {
    let a = (Math.atan2(y - SIZE / 2, x - SIZE / 2) * 180) / Math.PI + 90;
    if (a > 180) a -= 360;
    const part = (clamp(a, START, START + SWEEP) - START) / SWEEP;
    set(snap(min + part * (max - min), min, max, step));
  };
  const pan = usePanGesture({
    runOnJS: true,
    enabled: interactive && !disabled,
    minDistance: 0,
    onBegin: (e) => point(e.x, e.y),
    onUpdate: (e) => point(e.x, e.y),
  });
  const needle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${deg.get().toFixed(2)}deg` }],
  }));
  const housing = housingOf(t);
  const status = ratio >= 0.85 ? "High" : ratio >= 0.6 ? "Watch" : "Safe";
  const text = `${value} ${unit}, ${status}`;
  const a11y = interactive
    ? adjustable({ label, value, min, max, step, page: step * 4, text, disabled, set })
    : {
        accessible: true,
        role: "meter" as const,
        accessibilityLabel: label,
        "aria-valuemin": min,
        "aria-valuemax": max,
        "aria-valuenow": value,
        "aria-valuetext": text,
      };
  return (
    <GestureDetector gesture={pan} touchAction={interactive ? "none" : "auto"}>
      <View
        {...a11y}
        style={[
          // A scale runs the same way in every language.
          {
            width: SIZE,
            height: SIZE,
            borderRadius: SIZE,
            direction: "ltr",
            opacity: disabled ? 0.5 : 1,
          },
          focusRing(t),
          web({ userSelect: "none", cursor: interactive && !disabled ? "pointer" : "auto" }),
          style,
        ]}
      >
        <View style={StyleSheet.absoluteFill}>
          <Svg width={SIZE} height={SIZE} viewBox={VIEW}>
            <Circle cy={6} r={92} fill="#000" opacity={0.16} />
            <Circle cy={2} r={93} fill={housing.dim} />
            <Circle cy={-1} r={92} fill={housing.body} />
            {[45, 135, 225, 315].map((d) => {
              const [x, y] = polar(d, 84);
              return (
                <G key={d} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
                  <Circle r={3.8} strokeWidth={1} stroke={housing.dim} fill={housing.tray} />
                  <Line x1={-2} y1={2} x2={2} y2={-2} stroke={housing.slot} strokeWidth={1.3} />
                </G>
              );
            })}
            {/* The face lies in the housing, so its upper edge is in the shade. */}
            <Circle r={75.5} fill={housing.dim} />
            <Circle r={74} fill={t.colors.card} />
            <Path
              d="M-74 0a74 74 0 0 1 148 0a74 69 0 0 0 -148 0z"
              fill={t.colors.foreground}
              opacity={0.13}
            />
            {/* Three bands */}
            <Path
              d={arc(START, START + SWEEP * 0.59, 65)}
              fill="none"
              stroke={t.colors.success}
              strokeWidth={4}
            />
            <Path
              d={arc(START + SWEEP * 0.6, START + SWEEP * 0.84, 65)}
              fill="none"
              stroke="#e0ab00"
              strokeWidth={4}
            />
            <Path
              d={arc(START + SWEEP * 0.85, START + SWEEP, 65)}
              fill="none"
              stroke={t.colors.destructive}
              strokeWidth={4}
            />
            {Array.from({ length: 25 }, (_, i) => {
              const d = START + (i / 24) * SWEEP;
              const major = i % 4 === 0;
              const [x1, y1] = polar(d, major ? 53 : 57);
              const [x2, y2] = polar(d, 62);
              const [tx, ty] = polar(d, 43);
              return (
                // oxlint-disable-next-line react/no-array-index-key
                <G key={i}>
                  <Line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={t.colors.cardForeground}
                    strokeWidth={major ? 2 : 1}
                  />
                  {major && (
                    <SvgText
                      x={tx}
                      y={ty + 3.6}
                      textAnchor="middle"
                      fontSize={10.5}
                      fontWeight="700"
                      fill={t.colors.cardForeground}
                    >
                      {String(Number((min + ((max - min) * i) / 24).toFixed(1)))}
                    </SvgText>
                  )}
                </G>
              );
            })}
          </Svg>
        </View>
        <Animated.View style={[StyleSheet.absoluteFill, needle]}>
          <Svg width={SIZE} height={SIZE} viewBox={VIEW}>
            <Path
              d="M-2.4 17L-0.9 -58h1.8L2.4 17Z"
              fill="#000"
              opacity={0.16}
              transform="translate(1.5 3)"
            />
            <Path d="M-2.6 17L-0.9 -58h1.8L2.6 17Z" fill={t.colors.destructive} />
            <Rect x={-4} y={9} width={8} height={11} rx={2} fill={t.colors.destructive} />
          </Svg>
        </Animated.View>
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <Svg width={SIZE} height={SIZE} viewBox={VIEW}>
            <Circle cy={1.5} r={8} fill="#000" opacity={0.25} />
            <Circle r={7.5} fill={t.colors.foreground} />
            <Circle r={2} fill={t.colors.card} />
          </Svg>
        </View>
        <View
          pointerEvents="none"
          style={{ position: "absolute", start: 0, end: 0, bottom: "16%", alignItems: "center" }}
        >
          <View
            style={{
              paddingHorizontal: 8,
              paddingVertical: 4,
              borderRadius: 4,
              backgroundColor: housing.slot,
            }}
          >
            <Text
              allowFontScaling={false}
              style={[
                letters(t, { size: 12, weight: "800", lead: 1.1 }),
                { color: housing.onSlot, fontVariant: ["tabular-nums"] },
              ]}
            >
              {value.toFixed(step < 1 ? 1 : 0)} {unit}
            </Text>
          </View>
        </View>
      </View>
    </GestureDetector>
  );
}
