import * as React from "react";
import {
  AccessibilityInfo,
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { feel } from "@/registry/paradise/lib/feel";
import { paintOf, type Tone } from "@/registry/paradise/lib/paint";
import { DrawnTick, PUSH, PushBody, type PushSize, usePush } from "@/registry/paradise/lib/push";
import { bounce } from "@/registry/paradise/lib/spring";
import { letters, useTheme, web } from "@/registry/paradise/lib/theme";

const DRAIN = { stiffness: 170, damping: 26 };
const tick = () => feel("tick");
/**
 * For what cannot be undone. Hold it and it fills, let go and it runs empty. Someone with a screen reader or a switch cannot hold,
 * so a press from there asks to be pressed once more.
 */
export function HoldButton({
  children,
  onConfirm,
  time = 1100,
  tone = "red",
  size = "md",
  done = "Done",
  again = "Press again to confirm",
  disabled = false,
  style,
}: {
  children: string;
  onConfirm: () => void;
  /** Milliseconds to hold. */
  time?: number;
  tone?: Tone;
  size?: PushSize;
  done?: string;
  again?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const { still } = t;
  const paint = paintOf(t, tone);
  const [state, setState] = React.useState<"idle" | "asked" | "done">("idle");
  const { at, lean, down, up, width } = usePush({ disabled: disabled || state === "done" });
  const [wide, setWide] = React.useState(0);
  const level = useSharedValue(0);
  const back = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  // True from the finger until just after it. A press without one comes from a screen reader or a switch.
  const touched = React.useRef(false);
  const forget = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  React.useEffect(
    () => () => {
      clearTimeout(back.current);
      clearTimeout(forget.current);
    },
    [],
  );
  const finish = () => {
    setState("done");
    feel("success");
    AccessibilityInfo.announceForAccessibility(done);
    onConfirm();
    up();
    clearTimeout(back.current);
    back.current = setTimeout(() => {
      setState("idle");
      level.set(0);
    }, 1700);
  };
  const start = () => {
    if (disabled || state === "done") return;
    level.set(
      withTiming(
        1,
        { duration: Math.max(0, 1 - level.get()) * time, easing: Easing.linear },
        (finished) => {
          "worklet";
          if (finished) scheduleOnRN(finish);
        },
      ),
    );
  };
  const stop = () => {
    if (state === "done" || level.get() >= 1) return;
    cancelAnimation(level);
    level.set(bounce(0, DRAIN, still));
  };
  // Five notches on the way.
  useAnimatedReaction(
    () => Math.floor(level.get() * 5),
    (now, before) => {
      if (before !== null && now > before && now < 5) scheduleOnRN(tick);
    },
  );
  const bar = useAnimatedStyle(() => ({
    transform: [{ translateX: (Math.min(level.get(), 1) - 1) * wide * (t.rtl ? -1 : 1) }],
  }));
  const { font } = PUSH[size];
  const words = letters(t, { size: font, weight: "800", lead: 1.3 });
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={state === "done" ? done : state === "asked" ? again : children}
      accessibilityHint={state === "idle" ? "Hold to confirm" : undefined}
      disabled={disabled}
      aria-disabled={disabled || undefined}
      onPressIn={(e) => {
        touched.current = true;
        clearTimeout(forget.current);
        down(e);
        start();
      }}
      onPressOut={() => {
        up();
        stop();
        forget.current = setTimeout(() => {
          touched.current = false;
        }, 300);
      }}
      onPress={() => {
        if (touched.current || state === "done") return;
        if (state === "asked") {
          level.set(1);
          finish();
          return;
        }
        setState("asked");
        AccessibilityInfo.announceForAccessibility(again);
        back.current = setTimeout(() => setState("idle"), 5000);
      }}
      // Held longer than a press it is still the same one.
      onLongPress={() => {}}
      style={[
        { alignSelf: "flex-start", opacity: disabled ? 0.5 : 1 },
        web({
          outlineColor: t.colors.ring,
          outlineOffset: 3,
          touchAction: "manipulation",
          userSelect: "none",
        }),
        style,
      ]}
    >
      <PushBody
        at={at}
        lean={lean}
        tilt={0.28}
        paint={paint}
        size={size}
        onWidth={(w) => {
          width.current = w;
          setWide(w);
        }}
        under={
          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              { backgroundColor: paint.wall, borderEndWidth: 3, borderColor: paint.foot },
              wide ? bar : { opacity: 0 },
            ]}
          />
        }
      >
        {/* What it says now and what it says at the end lie on each other, so it keeps its width. */}
        <View style={{ alignItems: "center", justifyContent: "center" }}>
          <Text style={[words, { color: paint.on, opacity: state === "idle" ? 1 : 0 }]}>
            {children}
          </Text>
          <View
            style={{
              ...StyleSheet.absoluteFill,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              opacity: state === "done" ? 1 : 0,
            }}
          >
            <DrawnTick on={state === "done"} size={font * 1.4} color={paint.on} />
            <Text numberOfLines={1} style={[words, { color: paint.on }]}>
              {done}
            </Text>
          </View>
          {state === "asked" && (
            <Text
              style={[
                letters(t, { size: 12, weight: "800", lead: 1.15 }),
                {
                  position: "absolute",
                  start: -12,
                  end: -12,
                  textAlign: "center",
                  color: paint.on,
                },
              ]}
            >
              {again}
            </Text>
          )}
        </View>
      </PushBody>
    </Pressable>
  );
}
