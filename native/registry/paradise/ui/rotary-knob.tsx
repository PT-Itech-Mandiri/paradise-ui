import * as React from "react";
import { type StyleProp, StyleSheet, Text, View, type ViewStyle } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import Svg, { Circle, Ellipse, G, Line, Path, Rect, Text as SvgText } from "react-native-svg";
import { useKept } from "@/registry/paradise/lib/children";
import { feel } from "@/registry/paradise/lib/feel";
import { adjustable, focusRing, turned } from "@/registry/paradise/lib/machine";
import { housingOf, paintOf, type Tone } from "@/registry/paradise/lib/paint";
import { bounce, snap } from "@/registry/paradise/lib/spring";
import { letters, useTheme, web } from "@/registry/paradise/lib/theme";

const SIZE = 176;
const VIEW = "-100 -100 200 200";
const SWEEP = 280;
const TURN = { stiffness: 700, damping: 40 };
const COAST = { stiffness: 120, damping: 20 };
const HELD = { stiffness: 2000, damping: 90 };
const at = (deg: number, r: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [Number((Math.cos(a) * r).toFixed(2)), Number((Math.sin(a) * r).toFixed(2))] as const;
};
/** The grip: flutes round the edge, as deep as a finger needs. */
const FLUTES = 18;
const GRIP = (() => {
  const step = 360 / FLUTES;
  const all = Array.from({ length: FLUTES }, (_, i) => {
    const [a, b, c] = [at(i * step, 53), at(i * step + step * 0.62, 53), at((i + 1) * step, 53)];
    const dip = at(i * step + step * 0.81, 48.4);
    return `${i ? "" : `M${a.join(" ")}`}A53 53 0 0 1 ${b.join(" ")}Q${dip.join(" ")} ${c.join(" ")}`;
  });
  return `${all.join("")}Z`;
})();
/** A hundred units of the drawing are half of its size. */
const UNIT = SIZE / 200;
const layer = { position: "absolute", width: SIZE, height: SIZE } as const;

/**
 * A knob for a value on a scale. It turns with the finger round it, keeps going a little when it is spun, and gives way
 * softly at both ends. The light stays where it is while the flutes turn under it.
 */
export function RotaryKnob({
  label,
  value: given,
  defaultValue,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  marks = 5,
  format = String,
  tone = "ink",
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
  /** How many numbers stand round it. */
  marks?: number;
  format?: (value: number) => string;
  tone?: Tone;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const { still } = t;
  const [value, keep] = useKept(given, defaultValue ?? min, onValueChange);
  const angle = (v: number) => ((v - min) / (max - min || 1)) * SWEEP - SWEEP / 2;
  const deg = useSharedValue(angle(value));
  const held = React.useRef<{ last: number; deg: number; t: number; speed: number } | null>(null);
  const now = React.useRef(value);
  const rest = angle(value);
  React.useEffect(() => {
    now.current = value;
    if (!held.current) deg.set(bounce(rest, TURN, still));
  }, [value, rest, still, deg]);
  const go = (to: number) => {
    const next = snap(to, min, max, step);
    if (next === now.current) return;
    now.current = next;
    feel(next === min || next === max ? "stop" : "tick");
    keep(next);
  };
  const from = (d: number) => ((d + SWEEP / 2) / SWEEP) * (max - min) + min;
  const finger = (x: number, y: number) => (Math.atan2(y - SIZE / 2, x - SIZE / 2) * 180) / Math.PI;
  const pan = usePanGesture({
    runOnJS: true,
    enabled: !disabled,
    minDistance: 0,
    onActivate: (e) => {
      held.current = { last: finger(e.x, e.y), deg: angle(now.current), t: Date.now(), speed: 0 };
    },
    onUpdate: (e) => {
      const h = held.current;
      if (!h) return;
      const f = finger(e.x, e.y);
      const by = turned(h.last, f);
      const time = Date.now();
      h.speed = h.speed * 0.6 + (by / Math.max(0.008, (time - h.t) / 1000)) * 0.4;
      h.last = f;
      h.t = time;
      h.deg += by;
      const end = SWEEP / 2;
      // Past the end it goes on, ever harder, by a few degrees.
      const over = Math.max(0, Math.abs(h.deg) - end);
      const shown =
        Math.sign(h.deg) * (Math.min(Math.abs(h.deg), end) + 7 * (1 - Math.exp(-over / 30)));
      go(from(h.deg));
      deg.set(bounce(shown, HELD, still));
    },
    onFinalize: () => {
      const h = held.current;
      held.current = null;
      if (!h) return;
      // Held still first, it is let go and not spun.
      const spun = Math.abs(h.speed) > 220 && Date.now() - h.t < 80;
      if (spun) go(from(h.deg + h.speed * 0.11));
      deg.set(bounce(angle(now.current), spun ? COAST : TURN, still));
    },
  });
  const turn = useAnimatedStyle(() => ({ transform: [{ rotate: `${deg.get().toFixed(2)}deg` }] }));
  const housing = housingOf(t);
  const paint = paintOf(t, tone);
  const ticks = Math.max(1, (marks - 1) * 5);
  return (
    <View
      style={[{ width: SIZE, alignItems: "center", gap: 4, opacity: disabled ? 0.5 : 1 }, style]}
    >
      <GestureDetector gesture={pan} touchAction="none">
        <View
          {...adjustable({ label, value, min, max, step, text: format(value), disabled, set: go })}
          style={[
            // A scale runs the same way in every language.
            { width: SIZE, height: SIZE, borderRadius: SIZE, direction: "ltr" },
            focusRing(t),
            web({ userSelect: "none", cursor: "grab" }),
          ]}
        >
          <View style={layer}>
            <Svg width={SIZE} height={SIZE} viewBox={VIEW}>
              {Array.from({ length: ticks + 1 }, (_, i) => {
                const d = (i / ticks) * SWEEP - SWEEP / 2;
                const big = i % 5 === 0;
                const v = min + ((max - min) * i) / ticks;
                const [x1, y1] = at(d, big ? 65 : 68);
                const [x2, y2] = at(d, 74);
                const [tx, ty] = at(d, 87);
                return (
                  // oxlint-disable-next-line react/no-array-index-key
                  <G key={i}>
                    <Line
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      strokeLinecap="round"
                      strokeWidth={big ? 3 : 2}
                      stroke={v <= value + 1e-6 ? t.colors.foreground : housing.tray}
                    />
                    {big && (
                      <SvgText
                        x={tx}
                        y={ty + 4}
                        textAnchor="middle"
                        fontSize={11.5}
                        fontWeight="700"
                        fill={t.colors.mutedForeground}
                      >
                        {String(Number(v.toFixed(2)))}
                      </SvgText>
                    )}
                  </G>
                );
              })}
              <Circle cy={2} r={59} fill={housing.tray} />
              <Ellipse cy={13} rx={52} ry={51} fill="#000" opacity={0.22} />
            </Svg>
          </View>
          <Animated.View style={[layer, { top: 7 * UNIT }, turn]}>
            <Svg width={SIZE} height={SIZE} viewBox={VIEW}>
              <Path d={GRIP} fill={paint.foot} />
            </Svg>
          </Animated.View>
          <Animated.View style={[layer, { top: -2 * UNIT }, turn]}>
            <Svg width={SIZE} height={SIZE} viewBox={VIEW}>
              <Path d={GRIP} fill={paint.wall} />
              <Circle r={42} fill={paint.cap} />
              <Rect x={-2.4} y={-51} width={4.8} height={24} rx={2.4} fill={paint.on} />
            </Svg>
          </Animated.View>
          {/* The cap is a little hollow. Its shade comes from above and stays there. */}
          <View pointerEvents="none" style={[StyleSheet.absoluteFill, { top: -2 * UNIT }]}>
            <Svg width={SIZE} height={SIZE} viewBox={VIEW}>
              <Path d="M-42 0a42 42 0 0 1 84 0a42 38.5 0 0 0 -84 0z" fill="#000" opacity={0.16} />
              <Circle r={42} fill="none" stroke={paint.foot} strokeWidth={1.2} opacity={0.7} />
            </Svg>
          </View>
        </View>
      </GestureDetector>
      <View aria-hidden style={{ marginTop: -12, alignItems: "center", gap: 4 }}>
        <Text
          maxFontSizeMultiplier={1.5}
          style={[
            letters(t, { size: 18, weight: "800", lead: 1.25 }),
            { fontVariant: ["tabular-nums"] },
          ]}
        >
          {format(value)}
        </Text>
        <Text
          style={[letters(t, { size: 14, weight: "600" }), { opacity: 0.75, textAlign: "center" }]}
        >
          {label}
        </Text>
      </View>
    </View>
  );
}
