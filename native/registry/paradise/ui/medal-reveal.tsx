import * as React from "react";
import { type StyleProp, Text, View, type ViewStyle } from "react-native";
import {
  GestureDetector,
  useExclusiveGestures,
  usePanGesture,
  useTapGesture,
} from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";
import { mix } from "@/registry/paradise/lib/colour";
import { feel } from "@/registry/paradise/lib/feel";
import { letters, moves, useTheme } from "@/registry/paradise/lib/theme";

export type MedalMetal = "gold" | "silver" | "bronze";
/** Flat inks: the rim, the field, the line between them and the edge one sees from the side. */
export const METAL: Record<
  MedalMetal,
  readonly [rim: string, field: string, line: string, edge: string]
> = {
  gold: ["#DFA02B", "#F0C04F", "#A86F14", "#8A5910"],
  silver: ["#AEB4BC", "#CDD2D8", "#767E89", "#5E6570"],
  bronze: ["#B8703E", "#D4915C", "#81461F", "#683818"],
};
/** How a medal hangs: the swing of its ribbon, and its own swing on the ring at the end of it. */
export type Swing = { a: number; av: number; b: number; bv: number; y: number; yv: number };
const DROP: Swing = { a: 0.34, av: 0, b: -0.2, bv: 0, y: -1.05, yv: 0 };
const REST: Swing = { a: 0, av: 0, b: 0, bv: 0, y: 0, yv: 0 };
/**
 * One step of a medal on its ribbon. `y` is how far it still has to fall, in lengths of the ribbon: it falls freely, and the
 * ribbon stops it with a jerk that shakes the medal.
 */
export function swing(s: Swing, dt: number, hold?: number): Swing {
  let { a, av, b, bv, y, yv } = s;
  const n = Math.max(1, Math.ceil(dt / 0.004));
  const h = dt / n;
  for (let i = 0; i < n; i++) {
    if (y < 0) yv += 15 * h;
    else yv += (-900 * y - 34 * yv) * h;
    const was = y;
    y += yv * h;
    if (was < 0 && y >= 0) bv += (a >= 0 ? 1 : -1) * yv * 0.6;
    if (hold === undefined) av += (-26 * Math.sin(a) - 1.5 * av) * h;
    else av += (420 * (hold - a) - 34 * av) * h;
    a += av * h;
    // The medal comes after the ribbon and is lighter on its ring than the ribbon on its hook.
    bv += (-120 * (b - a) - 5.5 * bv) * h;
    b += bv * h;
  }
  return { a, av, b, bv, y, yv };
}
const atRest = (s: Swing) =>
  Math.abs(s.a) + Math.abs(s.b) < 0.004 &&
  Math.abs(s.av) + Math.abs(s.bv) < 0.02 &&
  Math.abs(s.y) < 0.001;
/** The rim of a struck medal, with its notches. */
const RIM = `${Array.from({ length: 48 }, (_, i) => {
  const a = (i / 48) * Math.PI * 2;
  const r = i % 2 ? 49.4 : 46.6;
  return `${i ? "L" : "M"}${(Math.sin(a) * r).toFixed(2)} ${(-Math.cos(a) * r).toFixed(2)}`;
}).join("")}Z`;

/**
 * A medal that drops on its ribbon, swings and comes to rest, and then its name comes up. Push it and it swings again. With
 * reduced motion it simply hangs there. Give it another `key` to see it again.
 */
export function MedalReveal({
  name,
  note,
  metal = "gold",
  ribbon,
  size = 148,
  children,
  onLand,
  onRest,
  style,
}: {
  name: string;
  note?: string;
  metal?: MedalMetal;
  /** The ribbon and its two stripes. */
  ribbon?: readonly [string, string];
  /** Of the medal, in points. */
  size?: number;
  /** What is struck on it: a picture or a number. A function is given the ink to draw it with. */
  children?: React.ReactNode | ((ink: string) => React.ReactNode);
  /** The ribbon is tight: the moment for a sound or confetti. */
  onLand?: () => void;
  onRest?: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const { still } = t;
  const long = Math.round(size * 1.15);
  const [tall, setTall] = React.useState(0);
  const a = useSharedValue(DROP.a);
  const b = useSharedValue(DROP.b);
  const y = useSharedValue(DROP.y);
  const now = React.useRef<Swing>({ ...DROP });
  const frame = React.useRef(0);
  const hold = React.useRef<number | undefined>(undefined);
  const [landed, setLanded] = React.useState(false);
  /** It jumps on its ribbon, but it lands once. */
  const down = React.useRef(false);
  const tell = React.useRef({ onLand, onRest });
  tell.current = { onLand, onRest };
  const draw = () => {
    a.set(now.current.a);
    b.set(now.current.b);
    y.set(now.current.y);
  };
  const land = () => {
    down.current = true;
    setLanded(true);
    feel("stamp");
    tell.current.onLand?.();
  };
  const go = () => {
    if (frame.current) return;
    let last = Date.now();
    const tick = () => {
      const time = Date.now();
      const before = now.current.y;
      now.current = swing(now.current, Math.min((time - last) / 1000, 0.04), hold.current);
      last = time;
      if (!down.current && before < 0 && now.current.y >= 0) land();
      const rests = hold.current === undefined && atRest(now.current);
      if (rests) now.current = { ...REST };
      draw();
      frame.current = rests ? 0 : requestAnimationFrame(tick);
      if (rests) tell.current.onRest?.();
    };
    frame.current = requestAnimationFrame(tick);
  };
  React.useEffect(() => {
    if (still) {
      cancelAnimationFrame(frame.current);
      frame.current = 0;
      now.current = { ...REST };
      draw();
      if (!down.current) {
        land();
        tell.current.onRest?.();
      }
      return;
    }
    go();
    return () => {
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    };
  }, [still]);
  const knock = (right: boolean) => {
    if (still || now.current.y < -0.01) return;
    now.current.av += right ? 2.4 : -2.4;
    feel("press");
    go();
  };
  const pan = usePanGesture({
    testID: "medal",
    runOnJS: true,
    activeOffsetX: [-6, 6],
    failOffsetY: [-14, 14],
    onUpdate: (e) => {
      if (still || now.current.y < -0.01) return;
      hold.current = Math.max(-1.1, Math.min(1.1, -e.translationX / (long + size / 2)));
      go();
    },
    onFinalize: () => {
      if (hold.current === undefined) return;
      hold.current = undefined;
      go();
    },
  });
  const tap = useTapGesture({
    runOnJS: true,
    onDeactivate: (e) => {
      if (!e.canceled) knock(e.x > size / 2);
    },
  });
  const gesture = useExclusiveGestures(pan, tap);
  const band = useAnimatedStyle(() => ({
    transform: [
      // Before the box is measured it is out of sight above.
      { translateY: y.get() * (long + size) },
      { rotate: `${(a.get() * 180) / Math.PI}deg` },
    ],
  }));
  const disc = useAnimatedStyle(() => ({
    transform: [{ rotate: `${((b.get() - a.get()) * 180) / Math.PI}deg` }],
  }));
  const [rim, field, line, edge] = METAL[metal];
  const [first, second] = ribbon ?? [t.colors.primary, mix(t.colors.primary, 0.55, "#1b1622")];
  const height = long + size * 0.94;
  return (
    <View style={[{ alignSelf: "stretch", alignItems: "center", overflow: "hidden" }, style]}>
      <GestureDetector gesture={gesture} touchAction="pan-y">
        <View
          accessible
          accessibilityRole="button"
          accessibilityLabel={`${name}, ${metal} medal`}
          accessibilityHint="Push it to make it swing"
          accessibilityActions={[{ name: "activate" }]}
          onAccessibilityAction={() => knock(true)}
          onLayout={(e) => setTall(e.nativeEvent.layout.height)}
          style={{ width: size, height, opacity: tall || still ? 1 : 0.999 }}
        >
          <Animated.View style={[{ position: "absolute", inset: 0, transformOrigin: "top" }, band]}>
            <Svg
              width={size}
              height={long}
              viewBox="-50 0 100 115"
              style={{ position: "absolute", top: 0, overflow: "visible" }}
            >
              {/* Two bands that meet in the ring, the left one behind. They go on above the edge, for when it swings. */}
              <Path d="M-48.2-62H-20.7L9 104H-9Z" fill={second} />
              <Path d="M-43-62h3.6L1.5 104h-3Z" fill={first} opacity={0.55} />
              <Path d="M48.2-62H20.7L-9 104H9Z" fill={first} />
              <Path d="M43-62h-3.6L-1.5 104h3Z" fill={second} opacity={0.7} />
            </Svg>
            <Animated.View
              style={[
                {
                  position: "absolute",
                  top: long - size * 0.13,
                  width: size,
                  height: size,
                  transformOrigin: [size / 2, size * 0.03, 0],
                },
                disc,
              ]}
            >
              <Svg width={size} height={size} viewBox="-54 -56 108 112">
                <Circle cy={-48} r={6.5} fill="none" stroke={line} strokeWidth={3.5} />
                <Path d={RIM} fill={edge} translateY={3.2} />
                <Path d={RIM} fill={rim} />
                <Circle r={38.5} fill={line} />
                <Circle r={37} cy={0.9} fill={field} />
                <Circle r={33} fill="none" stroke={line} strokeWidth={1} strokeDasharray="1 3.3" />
              </Svg>
              <View
                style={{
                  position: "absolute",
                  inset: size * 0.26,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {typeof children === "function" ? children(edge) : children}
              </View>
            </Animated.View>
          </Animated.View>
        </View>
      </GestureDetector>
      <Animated.View
        aria-live="polite"
        style={[
          { marginTop: 16, alignItems: "center", gap: 4 },
          moves(t, ["opacity", "transform"], t.time.pop * 1.6),
          { opacity: landed ? 1 : 0, transform: [{ translateY: landed ? 0 : 8 }] },
        ]}
      >
        <Text style={[letters(t, { role: "title" }), { textAlign: "center" }]}>{name}</Text>
        {note ? (
          <Text
            style={[
              letters(t, { role: "body", ink: "mutedForeground" }),
              { textAlign: "center", maxWidth: 320 },
            ]}
          >
            {note}
          </Text>
        ) : null}
      </Animated.View>
    </View>
  );
}
