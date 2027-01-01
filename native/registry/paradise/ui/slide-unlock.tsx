import * as React from "react";
import { AccessibilityInfo, type StyleProp, Text, View, type ViewStyle } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { feel } from "@/registry/paradise/lib/feel";
import { IconChevronsRight, IconLock, IconLockOpen } from "@/registry/paradise/lib/icons";
import { capOf, DEEP, housingOf, paintOf, roundOf, type Tone } from "@/registry/paradise/lib/paint";
import { DrawnTick } from "@/registry/paradise/lib/push";
import { bounce, SPRINGS, thrown } from "@/registry/paradise/lib/spring";
import { letters, moves, useTheme, web } from "@/registry/paradise/lib/theme";

const HANDLE = 56;
const HEIGHT = 60;
/** Teeth in the rail: it clicks over each of them. */
const TEETH = 9;
const tick = () => feel("tick");
/**
 * A bolt on a rail, for one step that has to be meant. Drag it to the end or throw it. Let go too early and the spring pulls it
 * back over the same teeth.
 */
export function SlideUnlock({
  label = "Slide to dispatch",
  done = "Dispatched",
  tone = "red",
  onUnlock,
  resetAfter = 2200,
  disabled = false,
  style,
}: {
  label?: string;
  done?: string;
  tone?: Tone;
  onUnlock?: () => void;
  /** Milliseconds before it goes back. 0 stays open. */
  resetAfter?: number;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const { still } = t;
  const [unlocked, setUnlocked] = React.useState(false);
  const [wide, setWide] = React.useState(0);
  const back = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  React.useEffect(() => () => clearTimeout(back.current), []);
  const at = useSharedValue(0);
  const from = useSharedValue(0);
  const last = useSharedValue(0);
  const way = Math.max(1, wide - HANDLE - 10);
  // From right to left it is pushed to the left.
  const sign = t.rtl ? -1 : 1;
  const finish = () => {
    if (unlocked) return;
    setUnlocked(true);
    at.set(bounce(1, SPRINGS.press, still));
    feel("success");
    AccessibilityInfo.announceForAccessibility(done);
    onUnlock?.();
    if (resetAfter <= 0) return;
    clearTimeout(back.current);
    back.current = setTimeout(() => {
      setUnlocked(false);
      at.set(bounce(0, SPRINGS.follow, still));
    }, resetAfter);
  };
  useAnimatedReaction(
    () => Math.floor(Math.max(0, Math.min(1, at.get())) * TEETH + 0.02),
    (now, before) => {
      if (before !== null && now !== before) scheduleOnRN(tick);
    },
  );
  const pan = usePanGesture({
    enabled: !disabled && !unlocked,
    activeOffsetX: [-4, 4],
    failOffsetY: [-16, 16],
    onActivate: () => {
      "worklet";
      from.set(at.get());
    },
    onUpdate: (e) => {
      "worklet";
      last.set(Date.now());
      at.set(Math.max(0, Math.min(1, from.get() + (e.translationX * sign) / way)));
    },
    onDeactivate: (e) => {
      "worklet";
      // Thrown hard enough it gets there by itself.
      if (!e.canceled && at.get() + ((thrown(e.velocityX, last) * sign) / way) * 0.16 >= 0.86)
        scheduleOnRN(finish);
      else at.set(bounce(0, SPRINGS.pop, still));
    },
  });
  const housing = housingOf(t);
  const paint = paintOf(t, unlocked ? "teal" : tone);
  const handle = useAnimatedStyle(() => ({
    transform: [{ translateX: Math.max(-0.01, Math.min(1.015, at.get())) * way * sign }],
  }));
  const fill = useAnimatedStyle(() => ({ width: at.get() * way + HANDLE / 2 }));
  const words = useAnimatedStyle(() => ({ opacity: Math.max(0, 1 - at.get() * 1.6) }));
  const text = [
    letters(t, { size: 14, weight: "700" }),
    { color: housing.onSlot, textAlign: "center", flexShrink: 1 },
  ] as const;
  const middle = {
    position: "absolute",
    inset: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  } as const;
  return (
    <GestureDetector gesture={pan} touchAction="pan-y">
      <View
        accessible
        accessibilityRole="button"
        accessibilityLabel={unlocked ? done : label}
        aria-disabled={disabled || undefined}
        accessibilityActions={[{ name: "activate" }]}
        onAccessibilityAction={() => {
          if (!disabled) finish();
        }}
        onLayout={(e) => setWide(e.nativeEvent.layout.width)}
        {...web({
          tabIndex: disabled ? -1 : 0,
          onKeyDown: (e: { key: string; preventDefault: () => void }) => {
            if (disabled || (e.key !== "Enter" && e.key !== " ")) return;
            e.preventDefault();
            finish();
          },
        })}
        style={[
          {
            width: "100%",
            maxWidth: 384,
            height: HEIGHT,
            overflow: "hidden",
            borderRadius: roundOf(t, 1.5, 5, 18),
            backgroundColor: housing.slot,
            boxShadow: DEEP,
            opacity: disabled ? 0.5 : 1,
          },
          web({ outlineColor: t.colors.ring, outlineOffset: 3, userSelect: "none" }),
          style,
        ]}
      >
        <View
          style={{
            position: "absolute",
            inset: 4,
            overflow: "hidden",
            borderRadius: roundOf(t, 1.3, 4, 14),
          }}
        >
          <Animated.View
            style={[
              {
                position: "absolute",
                top: 0,
                bottom: 0,
                start: 0,
                backgroundColor: paint.cap,
                opacity: 0.55,
              },
              fill,
            ]}
          />
        </View>
        {/* The teeth of the rail */}
        <View
          style={{
            position: "absolute",
            start: 34,
            end: 34,
            bottom: 9,
            flexDirection: "row",
            justifyContent: "space-between",
          }}
        >
          {Array.from({ length: TEETH + 1 }, (_, i) => (
            <View
              // oxlint-disable-next-line react/no-array-index-key
              key={i}
              style={{
                width: 2,
                height: 5,
                borderRadius: 1,
                backgroundColor: housing.onSlot,
                opacity: 0.35,
              }}
            />
          ))}
        </View>
        <Animated.View style={[middle, { paddingStart: HANDLE }, words]}>
          <Text numberOfLines={2} maxFontSizeMultiplier={1.5} style={text}>
            {label}
          </Text>
          <View style={{ opacity: 0.7, transform: [{ scaleX: sign }] }}>
            <IconChevronsRight color={housing.onSlot} size={16} />
          </View>
        </Animated.View>
        <Animated.View
          style={[
            middle,
            { paddingEnd: HANDLE },
            moves(t, ["opacity"], 160),
            { opacity: unlocked ? 1 : 0 },
          ]}
        >
          <DrawnTick on={unlocked} color="#ffffff" />
          <Text numberOfLines={2} maxFontSizeMultiplier={1.5} style={[text, { color: "#ffffff" }]}>
            {done}
          </Text>
        </Animated.View>
        <Animated.View
          style={[
            {
              position: "absolute",
              top: 5,
              start: 5,
              width: HANDLE,
              height: 45,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: roundOf(t, 1.1, 4, 13),
              ...capOf(paint, 5),
            },
            handle,
          ]}
        >
          {unlocked ? (
            <IconLockOpen color={paint.on} size={22} strokeWidth={2.4} />
          ) : (
            <IconLock color={paint.on} size={22} strokeWidth={2.4} />
          )}
        </Animated.View>
      </View>
    </GestureDetector>
  );
}
