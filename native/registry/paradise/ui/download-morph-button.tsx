import * as React from "react";
import {
  AccessibilityInfo,
  Pressable,
  type StyleProp,
  Text,
  View,
  type ViewStyle,
} from "react-native";
import Animated, {
  Easing,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { wordsOf } from "@/registry/paradise/lib/children";
import { feel } from "@/registry/paradise/lib/feel";
import { IconDownload } from "@/registry/paradise/lib/icons";
import { DEEP, paintOf, type Tone } from "@/registry/paradise/lib/paint";
import { DrawnTick, PUSH, PushBody, usePush } from "@/registry/paradise/lib/push";
import { bounce } from "@/registry/paradise/lib/spring";
import { letters, moves, useTheme, web } from "@/registry/paradise/lib/theme";

type Phase = "idle" | "loading" | "done";
/** Heavy and without a bounce, so the paint never runs back. */
const LEVEL = { stiffness: 260, damping: 33 };

/** The number alone is drawn again as it runs. */
function Percent({ level }: { level: { get: () => number } }) {
  const t = useTheme();
  const [pct, setPct] = React.useState(0);
  useAnimatedReaction(
    () => Math.round(Math.max(0, Math.min(1, level.get())) * 100),
    (now, before) => {
      if (now !== before) scheduleOnRN(setPct, now);
    },
  );
  return (
    <Text
      style={[
        letters(t, { size: 14, weight: "700" }),
        { color: "#ffffff", fontVariant: ["tabular-nums"] },
      ]}
    >
      {pct}%
    </Text>
  );
}

/**
 * A download button that stays down while it works. A window opens in the cap, the paint runs through it with the number,
 * and when it is there the cap comes up again with a tick. The button keeps its size all the way.
 */
export function DownloadMorphButton({
  children = "Download spec PDF",
  done = "Saved",
  tone = "navy",
  onDownload,
  duration = 1600,
  resetAfter = 1800,
  disabled = false,
  style,
}: {
  children?: React.ReactNode;
  done?: string;
  tone?: Tone;
  /** Call `report(0..100)` as the parts arrive. */
  onDownload?: (report: (pct: number) => void) => Promise<void>;
  /** Milliseconds, when there is no `onDownload` and it only shows the way. */
  duration?: number;
  resetAfter?: number;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const { still } = t;
  const [phase, setPhase] = React.useState<Phase>("idle");
  const level = useSharedValue(0);
  const [bar, setBar] = React.useState(0);
  const most = React.useRef(0);
  const busy = React.useRef(false);
  const alive = React.useRef(true);
  const timers = React.useRef<ReturnType<typeof setTimeout>[]>([]);
  React.useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      timers.current.forEach(clearTimeout);
    };
  }, []);
  const after = (ms: number, f: () => void) => timers.current.push(setTimeout(f, ms));
  const { at, lean, down, up, width } = usePush({
    rest: phase === "loading" ? 0.8 : 0,
    disabled: disabled || phase !== "idle",
  });
  const words = wordsOf(children);
  const finish = () => {
    if (!alive.current) return;
    level.set(1);
    setPhase("done");
    feel("success");
    AccessibilityInfo.announceForAccessibility(done);
    if (resetAfter <= 0) return;
    after(resetAfter, () => {
      busy.current = false;
      setPhase("idle");
    });
  };
  const run = async () => {
    if (disabled || busy.current) return;
    busy.current = true;
    most.current = 0;
    level.set(0);
    setPhase("loading");
    AccessibilityInfo.announceForAccessibility("Downloading");
    if (onDownload) {
      try {
        await onDownload((p) => {
          // A report that is less than one before does not take the paint back.
          most.current = Math.max(most.current, Math.min(100, p) / 100);
          level.set(bounce(most.current, LEVEL, still));
        });
        finish();
      } catch {
        if (!alive.current) return;
        busy.current = false;
        feel("error");
        AccessibilityInfo.announceForAccessibility("Download failed");
        setPhase("idle");
      }
      return;
    }
    if (still) return void after(350, finish);
    level.set(withTiming(1, { duration, easing: Easing.out(Easing.poly(2.2)) }));
    after(duration, finish);
  };

  const paint = paintOf(t, phase === "done" ? "teal" : tone);
  const { font, gap, height, depth } = PUSH.md;
  const fill = useAnimatedStyle(() => ({
    width: Math.max(0, Math.min(1, level.get())) * Math.max(0, bar - 6),
  }));
  const part = (on: boolean, from: number): ViewStyle => ({
    ...(moves(t, ["transform", "opacity"], t.time.pop) as ViewStyle),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap,
    opacity: on ? 1 : 0,
    transform: [{ translateY: on || still ? 0 : from }],
  });
  const over = { position: "absolute", top: 0, bottom: 0, start: 0, end: 0 } as const;
  const text = [letters(t, { size: font, weight: "700" }), { color: paint.on, flexShrink: 1 }];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={phase === "done" ? done : words || "Download"}
      aria-busy={phase === "loading" || undefined}
      aria-disabled={disabled || undefined}
      disabled={disabled}
      hitSlop={Math.max(0, Math.ceil((44 - height - depth) / 2))}
      onPressIn={down}
      onPressOut={up}
      onPress={() => void run()}
      style={[
        { minWidth: 224, alignSelf: "flex-start", opacity: disabled ? 0.5 : 1 },
        web({ outlineColor: t.colors.ring, userSelect: "none" }),
        style,
      ]}
    >
      <PushBody
        at={at}
        lean={lean}
        paint={paint}
        size="md"
        onWidth={(w) => {
          width.current = w;
        }}
        under={
          <Animated.View
            pointerEvents="none"
            onLayout={(e) => setBar(e.nativeEvent.layout.width)}
            style={[
              moves(t, ["opacity", "transform"], t.time.pop),
              {
                position: "absolute",
                start: 9,
                end: 9,
                top: 9,
                bottom: 9,
                overflow: "hidden",
                borderRadius: 8,
                backgroundColor: paint.foot,
                boxShadow: DEEP,
                opacity: phase === "loading" ? 1 : 0,
                transform: [{ scaleY: phase === "loading" || still ? 1 : 0.5 }],
              },
            ]}
          >
            <Animated.View
              style={[
                {
                  position: "absolute",
                  start: 3,
                  top: 3,
                  bottom: 3,
                  borderRadius: 6,
                  backgroundColor: "#1f7672",
                },
                fill,
              ]}
            />
          </Animated.View>
        }
      >
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={{ alignItems: "center" }}
        >
          <Animated.View style={part(phase === "idle", -12)}>
            <IconDownload color={paint.on} size={20} strokeWidth={2.5} />
            <Text style={text}>{children}</Text>
          </Animated.View>
          <Animated.View style={[part(phase === "loading", 12), over]}>
            {phase === "loading" && <Percent level={level} />}
          </Animated.View>
          <Animated.View style={[part(phase === "done", 12), over]}>
            <DrawnTick on={phase === "done"} size={22} color={paint.on} />
            <Text style={text}>{done}</Text>
          </Animated.View>
        </View>
      </PushBody>
    </Pressable>
  );
}
