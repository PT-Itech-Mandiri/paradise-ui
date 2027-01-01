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
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import Svg, { Line, Rect } from "react-native-svg";
import { feel } from "@/registry/paradise/lib/feel";
import { IconChevronUp } from "@/registry/paradise/lib/icons";
import { clamp, focusRing } from "@/registry/paradise/lib/machine";
import { DEEP, housingOf, paintOf, roundOf } from "@/registry/paradise/lib/paint";
import { bounce } from "@/registry/paradise/lib/spring";
import { letters, useTheme, web } from "@/registry/paradise/lib/theme";
import { PushButton } from "@/registry/paradise/ui/push-button";

const OPEN = 118;
const LIFT = { stiffness: 230, damping: 24 };
const DROP = { stiffness: 420, damping: 32 };
const HELD = { stiffness: 900, damping: 45 };

/** The hatched edge says that this one is different. */
function Hatch() {
  return (
    <Svg width="100%" height={9}>
      <Rect width="100%" height={9} fill="#26241f" />
      {Array.from({ length: 40 }, (_, i) => (
        <Line
          // oxlint-disable-next-line react/no-array-index-key
          key={i}
          x1={i * 19.8 - 6}
          y1={12}
          x2={i * 19.8 + 9}
          y2={-3}
          stroke="#d9a900"
          strokeWidth={7}
        />
      ))}
    </Svg>
  );
}

/**
 * A button under a hinged cover, for what cannot be taken back. Lift the cover, then press. It falls shut by itself when
 * nobody is at it any more.
 */
export function GuardButton({
  children,
  onConfirm,
  cover = "Lift to unlock",
  done = "Done",
  wait = 5000,
  disabled = false,
  style,
}: {
  /** What the button does, in words. */
  children: string;
  /** Give a promise and the button stays down until it is through. */
  onConfirm: () => void | Promise<unknown>;
  /** What stands on the cover. */
  cover?: string;
  done?: string;
  /** Milliseconds the cover stays up after the hand is gone. It stays up while a screen reader is on. */
  wait?: number;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const { still } = t;
  const [open, setOpen] = React.useState(false);
  const shut = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  const dragged = React.useRef(0);
  const reading = React.useRef(false);
  const hinge = useSharedValue(0);
  React.useEffect(() => {
    void AccessibilityInfo.isScreenReaderEnabled()?.then((on) => {
      reading.current = on;
    });
    const watch = AccessibilityInfo.addEventListener("screenReaderChanged", (on) => {
      reading.current = on;
    });
    return () => {
      watch?.remove();
      clearTimeout(shut.current);
    };
  }, []);
  const fall = () => {
    clearTimeout(shut.current);
    setOpen(false);
    // It falls onto the plate: it cannot go through it.
    hinge.set(bounce(0, DROP, still));
  };
  const later = (ms = wait) => {
    clearTimeout(shut.current);
    shut.current = setTimeout(() => {
      if (reading.current) return;
      fall();
      feel("stop");
    }, ms);
  };
  const turn = (to: boolean) => {
    if (!to) {
      if (open) feel("stop");
      fall();
      return;
    }
    setOpen(true);
    hinge.set(bounce(OPEN, LIFT, still));
    if (open) return;
    feel("on");
    AccessibilityInfo.announceForAccessibility("The cover is open.");
    later();
  };
  const pull = React.useRef(0);
  const pan = usePanGesture({
    runOnJS: true,
    enabled: !disabled && !open,
    activeOffsetY: [-6, 6],
    onUpdate: (e) => {
      pull.current = clamp(-e.translationY * 1.7, 0, OPEN);
      hinge.set(bounce(pull.current, HELD, still));
    },
    onDeactivate: (e) => {
      dragged.current = Date.now();
      turn(!e.canceled && pull.current - e.velocityY * 0.08 > 48);
    },
  });
  const housing = housingOf(t);
  const ink = paintOf(t, "ink");
  const round = roundOf(t, 1, 3, 10);
  const lid = useAnimatedStyle(() => ({
    transform: [{ perspective: 620 }, { rotateX: `${Math.abs(hinge.get()).toFixed(2)}deg` }],
  }));
  const face = useAnimatedStyle(() => ({ opacity: Math.abs(hinge.get()) > 90 ? 0 : 1 }));
  const inside = useAnimatedStyle(() => ({ opacity: Math.abs(hinge.get()) > 90 ? 1 : 0 }));
  const shadow = useAnimatedStyle(() => {
    const a = Math.abs(hinge.get());
    return {
      opacity: Math.max(0, 1 - a / 80),
      transform: [{ scaleY: Math.max(0.05, Math.cos((Math.min(a, 88) * Math.PI) / 180)) }],
    };
  });
  const over = { position: "absolute", start: 7, end: 7, top: 5, bottom: 7 } as const;
  return (
    <View
      {...web({
        onKeyDown: (e: { key: string }) => {
          if (e.key === "Escape" && open) turn(false);
        },
      })}
      onAccessibilityEscape={() => turn(false)}
      style={[{ alignSelf: "flex-start", paddingTop: 32, opacity: disabled ? 0.5 : 1 }, style]}
    >
      <View style={{ ...housing.plate, padding: 12, borderRadius: roundOf(t, 1.2, 4, 14) }}>
        <View
          pointerEvents={open ? "auto" : "none"}
          accessibilityElementsHidden={!open}
          importantForAccessibility={open ? "auto" : "no-hide-descendants"}
          aria-hidden={!open}
          {...web({ inert: !open })}
          style={{
            paddingHorizontal: 12,
            paddingTop: 10,
            paddingBottom: 12,
            borderRadius: roundOf(t, 0.8, 3, 8),
            backgroundColor: housing.slot,
            boxShadow: DEEP,
          }}
        >
          <PushButton
            tone="red"
            disabled={disabled}
            style={{ alignSelf: "stretch", minWidth: 192 }}
            onPressIn={() => clearTimeout(shut.current)}
            onPressOut={() => later()}
            onPress={() => {
              if (!open) return;
              const work = onConfirm();
              const end = () => {
                AccessibilityInfo.announceForAccessibility(done);
                later(1500);
              };
              if (work instanceof Promise) {
                clearTimeout(shut.current);
                return work.then(end, (error: unknown) => {
                  later();
                  throw error;
                });
              }
              end();
              return Promise.resolve();
            }}
          >
            {children}
          </PushButton>
        </View>
        <Animated.View
          pointerEvents="none"
          style={[
            {
              position: "absolute",
              start: 8,
              end: 8,
              top: 8,
              bottom: 0,
              transformOrigin: "top",
              borderRadius: 10,
              boxShadow: "0px 6px 12px 0px rgba(0, 0, 0, 0.4)",
            },
            shadow,
          ]}
        />
        {/* The cover as it is seen. What is touched lies over it. */}
        <Animated.View
          pointerEvents="none"
          aria-hidden
          style={[over, { transformOrigin: "top" }, lid]}
        >
          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              {
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
                paddingTop: 12,
                borderRadius: round,
                backgroundColor: ink.cap,
                boxShadow: `inset 0px 1px 0px 0px ${ink.rim}, 0px 5px 0px 0px ${ink.wall}`,
              },
              face,
            ]}
          >
            <View style={{ position: "absolute", start: 0, end: 0, bottom: 0, opacity: 0.95 }}>
              <Hatch />
            </View>
            <Text
              numberOfLines={2}
              maxFontSizeMultiplier={1.2}
              style={[
                letters(t, { size: 14, weight: "800", lead: 1.2 }),
                { color: ink.on, textAlign: "center", paddingHorizontal: 16, paddingBottom: 6 },
              ]}
            >
              {children}
            </Text>
            <View
              style={{
                position: "absolute",
                top: 6,
                flexDirection: "row",
                alignItems: "center",
                gap: 4,
                opacity: 0.85,
              }}
            >
              <IconChevronUp color={ink.on} size={12} strokeWidth={3} />
              <Text
                maxFontSizeMultiplier={1.2}
                style={[letters(t, { size: 11, weight: "600", lead: 1 }), { color: ink.on }]}
              >
                {cover}
              </Text>
            </View>
          </Animated.View>
          {/* What is seen of it when it stands open: the ribbed inside */}
          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              {
                justifyContent: "space-evenly",
                paddingHorizontal: 12,
                borderRadius: round,
                backgroundColor: ink.wall,
              },
              inside,
            ]}
          >
            {[0, 1, 2].map((i) => (
              <View key={i} style={{ height: 3, borderRadius: 2, backgroundColor: ink.foot }} />
            ))}
          </Animated.View>
        </Animated.View>
        {/* The hinge */}
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            start: 20,
            end: 20,
            top: -3,
            height: 11,
            flexDirection: "row",
            justifyContent: "space-between",
          }}
        >
          {[0, 1].map((i) => (
            <View
              key={i}
              style={{
                width: 36,
                borderRadius: 3,
                backgroundColor: "#6d7078",
                boxShadow: "inset 0px -3px 0px 0px #52555c, 0px 2px 2px 0px rgba(0, 0, 0, 0.25)",
              }}
            />
          ))}
        </View>
      </View>
      <GestureDetector gesture={pan} touchAction="none">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${cover}: ${children}`}
          aria-expanded={open}
          disabled={disabled}
          aria-disabled={disabled || undefined}
          onPress={() => {
            if (Date.now() - dragged.current > 250) turn(!open);
          }}
          style={[
            // Open, the cover stands above the plate and is touched there.
            open
              ? { position: "absolute", start: 7, end: 7, top: 0, height: 44 }
              : { ...over, top: 37 },
            { borderRadius: round },
            focusRing(t),
          ]}
        />
      </GestureDetector>
    </View>
  );
}
