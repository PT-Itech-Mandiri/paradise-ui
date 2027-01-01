import * as React from "react";
import {
  AccessibilityInfo,
  AppState,
  Pressable,
  type StyleProp,
  Text,
  useWindowDimensions,
  View,
  type ViewStyle,
} from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  cancelAnimation,
  Easing,
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useKept } from "@/registry/paradise/lib/children";
import { feel } from "@/registry/paradise/lib/feel";
import {
  IconChevronLeft,
  IconChevronRight,
  IconPlayerPause,
  IconPlayerPlay,
  IconX,
} from "@/registry/paradise/lib/icons";
import { Overlay } from "@/registry/paradise/lib/overlay";
import { bounce } from "@/registry/paradise/lib/spring";
import { letters, moves, useTheme, web } from "@/registry/paradise/lib/theme";

export type Story = {
  id: string;
  /** Read aloud and written above the page. */
  title: string;
  node: React.ReactNode;
  /** How long it stays. 5 unless you say otherwise. */
  seconds?: number;
};
export type StoryMoment = "next" | "back" | "pause" | "play" | "end";
const HOME = { stiffness: 260, damping: 33 };
/** A press of this many milliseconds holds the page, a shorter one goes on. */
const HOLD = 220;
const LIGHT = "#f4f1ea";

function Key({
  label,
  disabled,
  onPress,
  children,
}: {
  label: string;
  disabled?: boolean;
  onPress: () => void;
  children: React.ReactNode;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      aria-disabled={disabled || undefined}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: pressed ? "rgba(244, 241, 234, 0.14)" : "transparent",
        opacity: disabled ? 0.4 : 1,
      })}
    >
      {children}
    </Pressable>
  );
}

function Fill({ clock, width, rtl }: { clock: SharedValue<number>; width: number; rtl: boolean }) {
  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: (clock.get() - 1) * width * (rtl ? -1 : 1) }],
  }));
  return <Animated.View style={[{ flex: 1, borderRadius: 2, backgroundColor: LIGHT }, style]} />;
}
function Bar({
  state,
  clock,
  rtl,
}: {
  state: "done" | "now" | "next";
  clock: SharedValue<number>;
  rtl: boolean;
}) {
  const [width, setWidth] = React.useState(0);
  return (
    <View
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={{
        flex: 1,
        height: 4,
        borderRadius: 2,
        overflow: "hidden",
        backgroundColor: "rgba(244, 241, 234, 0.3)",
      }}
    >
      {state === "done" && <View style={{ flex: 1, backgroundColor: LIGHT }} />}
      {state === "now" && width > 0 && <Fill clock={clock} width={width} rtl={rtl} />}
    </View>
  );
}

/**
 * Full pages that follow each other by themselves, each with a bar that fills. Press on the far side to go on and on the near
 * side to go back, hold to keep a page, pull it down to close. With reduced motion nothing goes on by itself.
 */
export function StoryPlayer({
  label,
  stories,
  open,
  onOpenChange,
  index,
  defaultIndex = 0,
  onIndexChange,
  onEnd,
  onMoment,
  style,
}: {
  /** What these stories are, read aloud. */
  label: string;
  stories: readonly Story[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  /** The last page has had its time. It closes as well. */
  onEnd?: () => void;
  onMoment?: (moment: StoryMoment) => void;
  /** For the page. */
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const { still, rtl } = t;
  const window = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [at, setAt] = useKept(index, defaultIndex, onIndexChange);
  const [paused, setPaused] = React.useState(false);
  // Held by a finger, which is not the same as the button: it goes on when the finger leaves.
  const [held, setHeld] = React.useState(false);
  const [away, setAway] = React.useState(false);
  const [reader, setReader] = React.useState(false);
  const [run, setRun] = React.useState(0);
  const last = stories.length - 1;
  const seconds = stories[at]?.seconds ?? 5;
  const clock = useSharedValue(0);
  const pull = useSharedValue(0);
  const left = React.useRef(0);
  const pressed = React.useRef(0);
  const close = () => onOpenChange(false);
  const go = (dir: 1 | -1) => {
    if (dir > 0 && at >= last) {
      onMoment?.("end");
      onEnd?.();
      return close();
    }
    onMoment?.(dir > 0 ? "next" : "back");
    feel("tick");
    // At the first page it begins again.
    if (at + dir < 0) return setRun((r) => r + 1);
    setAt(at + dir);
  };
  const latest = React.useRef(go);
  latest.current = go;
  const pause = () => {
    setPaused(!paused);
    onMoment?.(paused ? "play" : "pause");
  };
  React.useEffect(() => {
    if (!open) return;
    setPaused(false);
    setHeld(false);
    pull.set(0);
    void AccessibilityInfo.isScreenReaderEnabled().then(setReader);
    const watch = AccessibilityInfo.addEventListener("screenReaderChanged", setReader);
    // An app that is not looked at does not go on.
    const seen = AppState.addEventListener("change", (s) => setAway(s !== "active"));
    return () => {
      watch.remove();
      seen.remove();
    };
  }, [open, pull]);
  // A new page, and the clock begins anew.
  React.useEffect(() => {
    left.current = seconds * 1000;
    cancelAnimation(clock);
    clock.set(0);
  }, [open, at, run, seconds, clock]);
  const wait = paused || held || away;
  React.useEffect(() => {
    if (!open || still || wait) return;
    const since = Date.now();
    const whole = seconds * 1000;
    clock.set(1 - left.current / whole);
    clock.set(withTiming(1, { duration: left.current, easing: Easing.linear }));
    const next = setTimeout(() => latest.current(1), left.current);
    return () => {
      clearTimeout(next);
      cancelAnimation(clock);
      left.current = Math.max(0, left.current - (Date.now() - since));
    };
  }, [open, at, run, still, wait, seconds, clock]);

  const wide = window.width >= 640;
  const height = wide ? Math.min(760, window.height - 48) : window.height;
  const width = wide ? Math.round((height * 9) / 16) : window.width;
  const forward = rtl ? -1 : 1;
  const pan = usePanGesture({
    runOnJS: true,
    minDistance: 10,
    onActivate: () => setHeld(true),
    onUpdate: (e) => {
      if (still || Math.abs(e.translationX) > Math.abs(e.translationY)) return;
      pull.set(e.translationY > 0 ? e.translationY : e.translationY * 0.15);
    },
    onDeactivate: (e) => {
      setHeld(false);
      const side = Math.abs(e.translationX) > Math.abs(e.translationY);
      if (!e.canceled && !side && e.translationY + e.velocityY * 0.15 > 130) return close();
      pull.set(bounce(0, HOME, still));
      if (!e.canceled && side && Math.abs(e.translationX) > 40)
        go(e.translationX * forward < 0 ? 1 : -1);
    },
  });
  const page = useAnimatedStyle(() => ({
    transform: [
      { translateY: pull.get() },
      { scale: 1 - Math.min(0.12, Math.abs(pull.get()) / 2600) },
    ],
  }));
  const story = stories[at];
  const chevron = (dir: 1 | -1) => {
    const Icon = dir > 0 !== rtl ? IconChevronRight : IconChevronLeft;
    return (
      <Key
        label={dir < 0 ? "Page before" : at < last ? "Next page" : "Close the stories"}
        disabled={dir < 0 && !at}
        onPress={() => go(dir)}
      >
        <Icon color={LIGHT} />
      </Key>
    );
  };
  return (
    <Overlay shown={open} onClose={close}>
      <View
        accessibilityLabel={label}
        {...web({
          onKeyDown: (e: { key: string; preventDefault: () => void }) => {
            if (e.key === "ArrowRight") go(forward);
            else if (e.key === "ArrowLeft") go(forward === 1 ? -1 : 1);
            else return;
            e.preventDefault();
          },
        })}
        style={{
          flex: 1,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 16,
          backgroundColor: wide ? "rgba(20, 18, 30, 0.9)" : "#14121e",
        }}
      >
        {wide && chevron(-1)}
        <Animated.View
          style={[
            {
              width,
              height,
              paddingTop: wide ? 0 : insets.top,
              paddingBottom: wide ? 0 : insets.bottom,
            },
            page,
          ]}
        >
          <View
            style={{
              gap: 4,
              paddingHorizontal: wide ? 0 : 12,
              paddingTop: wide ? 0 : 12,
              paddingBottom: 8,
            }}
          >
            <View
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              style={{ flexDirection: "row", gap: 4 }}
            >
              {stories.map((s, i) => (
                <Bar
                  // A new bar for a new page, so that the clock begins anew.
                  key={`${s.id}-${i === at ? "now" : i < at ? "done" : "next"}`}
                  state={i < at || (still && i === at) ? "done" : i === at ? "now" : "next"}
                  clock={clock}
                  rtl={rtl}
                />
              ))}
            </View>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <Text
                numberOfLines={1}
                accessibilityRole="header"
                accessibilityLiveRegion="polite"
                accessibilityLabel={`${story?.title}, ${at + 1} of ${stories.length}`}
                style={[letters(t, { size: 16, weight: "600" }), { color: LIGHT, flex: 1 }]}
              >
                {story?.title}
              </Text>
              {/* On a phone the page itself is pressed; a screen reader has these. */}
              {!wide && reader && chevron(-1)}
              {!wide && reader && chevron(1)}
              {!still && (
                <Key label={paused ? "Go on" : "Pause"} onPress={pause}>
                  {paused ? <IconPlayerPlay color={LIGHT} /> : <IconPlayerPause color={LIGHT} />}
                </Key>
              )}
              <Key label="Close" onPress={close}>
                <IconX color={LIGHT} />
              </Key>
            </View>
          </View>
          <GestureDetector gesture={pan} touchAction="none">
            <Pressable
              testID="story-pages"
              accessible={false}
              delayLongPress={HOLD}
              onPressIn={() => {
                pressed.current = Date.now();
                setHeld(true);
              }}
              onPressOut={() => setHeld(false)}
              onPress={(e) => {
                if (Date.now() - pressed.current > HOLD) return;
                const x = (e.nativeEvent.pageX ?? window.width) - (window.width - width) / 2;
                const from = rtl ? width - x : x;
                go(from < width / 3 ? -1 : 1);
              }}
              style={[
                {
                  flex: 1,
                  overflow: "hidden",
                  backgroundColor: "#14121e",
                  borderRadius: wide ? Math.min(t.radius.box, 18) : 0,
                },
                style,
              ]}
            >
              {stories.map((s, i) =>
                Math.abs(i - at) > 1 ? null : (
                  // The next one comes over this one from the side, and leaves the same way when one goes back.
                  <Animated.View
                    key={s.id}
                    pointerEvents={i === at ? "box-none" : "none"}
                    accessibilityElementsHidden={i !== at}
                    importantForAccessibility={i === at ? "auto" : "no-hide-descendants"}
                    aria-hidden={i !== at}
                    style={[
                      moves(t, ["transform"], 340),
                      {
                        position: "absolute",
                        top: 0,
                        bottom: 0,
                        start: 0,
                        width,
                        overflow: "hidden",
                        backgroundColor: t.colors.card,
                        zIndex: i,
                        transform: [
                          { translateX: (i > at ? width : i < at ? -width / 4 : 0) * forward },
                        ],
                      },
                    ]}
                  >
                    {s.node}
                  </Animated.View>
                ),
              )}
            </Pressable>
          </GestureDetector>
        </Animated.View>
        {wide && chevron(1)}
      </View>
    </Overlay>
  );
}
