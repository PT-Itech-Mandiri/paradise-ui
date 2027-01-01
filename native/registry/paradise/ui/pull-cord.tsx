import * as React from "react";
import {
  AccessibilityInfo,
  Pressable,
  type StyleProp,
  Text,
  View,
  type ViewStyle,
} from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue, withSequence } from "react-native-reanimated";
import Svg, { Circle, Line } from "react-native-svg";
import { feel } from "@/registry/paradise/lib/feel";
import { clamp, Fade, focusRing } from "@/registry/paradise/lib/machine";
import { groundOf, housingOf, paintOf, roundOf, type Tone } from "@/registry/paradise/lib/paint";
import { bounce } from "@/registry/paradise/lib/spring";
import { letters, useTheme, web } from "@/registry/paradise/lib/theme";

/** The cord hangs this long, and trips the switch when it is pulled this much further. */
const LONG = 62;
const TRIP = 34;
const SNAP = { stiffness: 420, damping: 32 };
const HELD = { stiffness: 1500, damping: 70 };
/** A cord swings: this one is meant to go to and fro before it hangs still. */
const SWING = { stiffness: 70, damping: 3.2 };
const TURN = {
  from: { transform: [{ rotate: "0deg" }] },
  to: { transform: [{ rotate: "360deg" }] },
};
const BREATHE = { "0%": { opacity: 1 }, "50%": { opacity: 0.45 }, "100%": { opacity: 1 } };

/**
 * A cord to pull for something fresh: new figures, new orders. It clicks when it has been pulled far enough, and what it
 * calls begins when it is let go. The wheel in the box turns until the promise is through, and the cord swings out.
 */
export function PullCord({
  children,
  note,
  onPull,
  tone = "red",
  words = "beside",
  disabled = false,
  style,
}: {
  /** What a pull does: "Fetch new figures". */
  children: string;
  /** A second line, such as when it was last done. */
  note?: string;
  onPull: () => void | Promise<unknown>;
  tone?: Tone;
  /** Where the words stand. Under the cord takes no more room than the cord. */
  words?: "beside" | "under";
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const { still } = t;
  const [busy, setBusy] = React.useState(false);
  const tripped = React.useRef(false);
  const dragged = React.useRef(0);
  const later = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  React.useEffect(() => () => clearTimeout(later.current), []);
  const pull = useSharedValue(0);
  const swing = useSharedValue(0);
  const call = () => {
    const work = onPull();
    if (!(work instanceof Promise)) return;
    setBusy(true);
    AccessibilityInfo.announceForAccessibility("On its way");
    void work
      .then(
        () => feel("success"),
        () => feel("error"),
      )
      .finally(() => setBusy(false));
  };
  const trip = (now: boolean) => {
    if (now === tripped.current) return;
    tripped.current = now;
    feel(now ? "on" : "off");
  };
  const off = disabled || busy;
  const pan = usePanGesture({
    runOnJS: true,
    enabled: !off,
    minDistance: 5,
    onUpdate: (e) => {
      const far = Math.max(-6, e.translationY);
      // Light until the switch, stiff behind it.
      const at = far < TRIP ? far : TRIP + (1 - Math.exp(-(far - TRIP) / 40)) * 14;
      pull.set(bounce(at, HELD, still));
      const lean = (Math.atan2(-e.translationX, LONG + at) * 180) / Math.PI;
      swing.set(bounce(clamp(lean, -24, 24), { stiffness: 900, damping: 60 }, still));
      trip(at >= TRIP - 1);
    },
    onDeactivate: (e) => {
      dragged.current = Date.now();
      const go = tripped.current && !e.canceled;
      trip(false);
      pull.set(bounce(0, SNAP, still));
      swing.set(bounce(0, SWING, still));
      if (go) call();
    },
  });
  const press = () => {
    if (off || Date.now() - dragged.current < 250) return;
    clearTimeout(later.current);
    trip(true);
    pull.set(bounce(TRIP + 3, { stiffness: 700, damping: 45 }, still));
    later.current = setTimeout(() => {
      trip(false);
      pull.set(bounce(0, SNAP, still));
      // Let go, it swings out and comes to rest.
      if (!still) swing.set(withSequence(bounce(6, HELD, false), bounce(0, SWING, false)));
      call();
    }, 170);
  };
  const said = busy ? "On its way" : (note ?? "Pull and let go");
  const paint = paintOf(t, tone);
  const housing = housingOf(t);
  const cord = useAnimatedStyle(() => ({
    transform: [{ rotate: `${swing.get().toFixed(3)}deg` }],
  }));
  const line = useAnimatedStyle(() => ({ transform: [{ scaleY: (LONG + pull.get()) / LONG }] }));
  const bead = useAnimatedStyle(() => ({ transform: [{ translateY: pull.get() }] }));
  const wheel = useAnimatedStyle(() => ({
    transform: [{ rotate: `${(pull.get() * 4).toFixed(1)}deg` }],
  }));
  const under = words === "under";
  const beadShape = {
    borderTopLeftRadius: 13,
    borderTopRightRadius: 13,
    borderBottomLeftRadius: 17,
    borderBottomRightRadius: 17,
  } as const;
  return (
    <View
      style={[
        under
          ? { alignItems: "center", alignSelf: "flex-start" }
          : { flexDirection: "row", height: 176, alignItems: "flex-start", gap: 12 },
        { opacity: disabled ? 0.5 : 1 },
        style,
      ]}
    >
      <View style={{ width: 72, height: under ? 164 : 176 }}>
        <View
          aria-hidden
          style={{
            ...housing.plate,
            zIndex: 1,
            width: 72,
            height: 58,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: roundOf(t, 1.1, 4, 13),
          }}
        >
          <View style={{ width: 40, height: 40 }}>
            <Svg width={40} height={40} viewBox="-20 -20 40 40">
              <Circle r={18} fill={housing.dim} />
            </Svg>
            <Animated.View
              key={busy ? "busy" : "idle"}
              style={[
                { position: "absolute" },
                busy
                  ? {
                      animationName: still ? BREATHE : TURN,
                      animationDuration: still ? "1.8s" : "900ms",
                      animationIterationCount: "infinite",
                      animationTimingFunction: "linear",
                    }
                  : wheel,
              ]}
            >
              <Svg width={40} height={40} viewBox="-20 -20 40 40">
                <Circle r={15} fill="#5d626a" />
                {[0, 120, 240].map((deg) => (
                  <Circle
                    key={deg}
                    r={4.2}
                    cx={Math.cos((deg * Math.PI) / 180) * 8}
                    cy={Math.sin((deg * Math.PI) / 180) * 8}
                    fill={housing.body}
                  />
                ))}
                <Circle r={2.6} fill={housing.dim} />
              </Svg>
            </Animated.View>
          </View>
        </View>
        <GestureDetector gesture={pan} touchAction="none">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={children}
            accessibilityHint={said}
            aria-busy={busy || undefined}
            aria-disabled={off || undefined}
            disabled={disabled}
            onPress={press}
            style={[
              { position: "absolute", top: 54, left: 14, width: 44, height: 112, borderRadius: 10 },
              focusRing(t),
              web({ cursor: "grab" }),
            ]}
          >
            <Animated.View
              pointerEvents="none"
              style={[{ width: 44, height: 112, transformOrigin: "top" }, cord]}
            >
              <Animated.View
                style={[
                  {
                    position: "absolute",
                    top: 0,
                    left: 20.5,
                    width: 3,
                    height: LONG,
                    transformOrigin: "top",
                  },
                  line,
                ]}
              >
                {/* Twisted of two strands */}
                <Svg width={3} height={LONG}>
                  <Line x1={1.5} y1={0} x2={1.5} y2={LONG} stroke="#a08b66" strokeWidth={3} />
                  <Line
                    x1={1.5}
                    y1={0}
                    x2={1.5}
                    y2={LONG}
                    stroke="#7e6b4b"
                    strokeWidth={3}
                    strokeDasharray="2 3"
                  />
                </Svg>
              </Animated.View>
              <Animated.View
                style={[
                  { position: "absolute", top: LONG - 5, left: 7, width: 30, height: 40 },
                  bead,
                ]}
              >
                <View
                  style={{
                    position: "absolute",
                    left: 4,
                    right: 4,
                    bottom: 0,
                    height: 20,
                    borderRadius: 10,
                    boxShadow: groundOf(t),
                  }}
                />
                <View
                  style={[
                    beadShape,
                    {
                      position: "absolute",
                      inset: 0,
                      backgroundColor: paint.cap,
                      boxShadow: `inset -4px -3px 0px 0px ${paint.dim}, inset 0px 1px 0px 0px ${paint.rim}, 0px 3px 0px 0px ${paint.wall}`,
                    },
                  ]}
                />
                {[17, 23].map((y) => (
                  <View
                    key={y}
                    style={{
                      position: "absolute",
                      left: 1,
                      right: 1,
                      top: y,
                      height: 2.5,
                      backgroundColor: paint.wall,
                    }}
                  />
                ))}
              </Animated.View>
            </Animated.View>
          </Pressable>
        </GestureDetector>
      </View>
      <View
        aria-hidden
        importantForAccessibility="no-hide-descendants"
        style={[{ flexShrink: 1, gap: 2 }, under ? { alignItems: "center" } : { paddingTop: 10 }]}
      >
        <Text style={letters(t, { size: 14, weight: "700" })}>{children}</Text>
        <Fade still={still} style={[letters(t, { size: 12 }), { opacity: 0.75 }]}>
          {said}
        </Fade>
      </View>
    </View>
  );
}
