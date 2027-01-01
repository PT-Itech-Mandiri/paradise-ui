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
import Animated, {
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";
import { feel } from "@/registry/paradise/lib/feel";
import { IconArrowDown, IconCheck } from "@/registry/paradise/lib/icons";
import { bounce } from "@/registry/paradise/lib/spring";
import { letters, moves, useTheme, web } from "@/registry/paradise/lib/theme";

const STUB = 76;
const crackle = () => feel("tick");
/** The stub whole, with half a hole every 12 points along the line. */
function holed(w: number) {
  let d = "M0 0";
  for (let x = 6; x + 3.2 < w; x += 12) d += `H${x - 3.2}A3.2 3.2 0 0 0 ${x + 3.2} 0`;
  return `${d}H${w}V${STUB}H0Z`;
}
/** Torn paper: the same small teeth every time. */
function ragged(w: number) {
  const points = Array.from(
    { length: 41 },
    (_, i) => `L${(i * w) / 40} ${((((i * 37 + 3) % 7) / 7) * 4 + (i % 2) * 2.5).toFixed(2)}`,
  );
  return `M0 ${STUB}${points.join("")}L${w} ${STUB}Z`;
}

/**
 * A slip with a stub to tear off: what is about to be sent, read once more, and then off it goes. Pull the stub down and it
 * rips along the holes from one side. A press tears it too.
 */
export function TearTicket({
  children,
  action,
  hint = "Pull down, or press",
  done = "Sent",
  onTear,
  resetAfter = 0,
  defaultTorn = false,
  disabled = false,
  style,
}: {
  /** What is on the slip. */
  children: React.ReactNode;
  /** What tearing does, on the stub. */
  action: string;
  hint?: string;
  done?: string;
  onTear: () => void;
  /** Milliseconds until a new stub comes, 0 for never. */
  resetAfter?: number;
  /** It went before: the slip lies there without its stub. */
  defaultTorn?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const { still } = t;
  const sign = t.rtl ? -1 : 1;
  const [torn, setTorn] = React.useState(defaultTorn);
  const [width, setWidth] = React.useState(320);
  const later = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  const gone = React.useRef(defaultTorn);
  // 0 whole, 1 hanging by the last hole, and from 1 to 2 it falls.
  const rip = useSharedValue(defaultTorn ? 2 : 0);
  /** How far a new stub still has to come. */
  const come = useSharedValue(0);
  React.useEffect(() => () => clearTimeout(later.current), []);
  useAnimatedReaction(
    () => Math.floor(Math.max(0, Math.min(1, rip.get())) * 7),
    (now, before) => {
      if (before !== null && now > before) scheduleOnRN(crackle);
    },
  );
  const tear = () => {
    if (gone.current || disabled) return;
    gone.current = true;
    setTorn(true);
    feel("stamp");
    rip.set(
      still ? 2 : withSequence(withTiming(1, { duration: 140 }), withTiming(2, { duration: 520 })),
    );
    AccessibilityInfo.announceForAccessibility(done);
    onTear();
    if (resetAfter <= 0) return;
    later.current = setTimeout(() => {
      gone.current = false;
      setTorn(false);
      rip.set(0);
      if (!still) {
        come.set(-STUB);
        come.set(withTiming(0, { duration: 260 }));
      }
      feel("tick");
    }, resetAfter);
  };
  const pan = usePanGesture({
    enabled: !disabled && !torn,
    runOnJS: true,
    minDistance: 6,
    onUpdate: (e) => {
      rip.set(Math.max(0, Math.min(0.98, (e.translationY + Math.abs(e.translationX) * 0.4) / 74)));
    },
    onDeactivate: (e) => {
      const pulled = (e.translationY + Math.abs(e.translationX) * 0.4) / 74;
      if (!e.canceled && pulled + e.velocityY * 0.00035 > 0.62) tear();
      else rip.set(bounce(0, { stiffness: 260, damping: 33 }, still));
    },
  });
  const stub = useAnimatedStyle(() => {
    const r = Math.max(0, Math.min(1, rip.get()));
    const f = Math.max(0, rip.get() - 1);
    return {
      opacity: Math.max(0, 1 - Math.max(0, f - 0.35) * 1.9),
      transform: [
        { translateX: f * 34 * sign },
        { translateY: r * 5 + f * f * 210 + come.get() },
        { rotate: `${(r * 13 + f * 26) * sign}deg` },
      ],
    };
  });
  const success = t.colors.success;
  const paper = t.colors.card;
  return (
    <View
      style={[{ width: "100%", maxWidth: 320 }, style]}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
    >
      <View
        style={{
          padding: 20,
          backgroundColor: paper,
          borderTopStartRadius: 4,
          borderTopEndRadius: 4,
          boxShadow:
            t.mode === "dark"
              ? "0px 1px 3px 0px rgba(0, 0, 0, 0.6)"
              : "0px 1px 3px 0px rgba(0, 0, 0, 0.2), 0px 6px 14px 0px rgba(0, 0, 0, 0.1)",
        }}
      >
        {children}
        <Animated.View
          accessibilityElementsHidden={!torn}
          importantForAccessibility={torn ? "auto" : "no-hide-descendants"}
          aria-hidden={!torn}
          style={[
            moves(t, ["opacity", "transform"]),
            {
              position: "absolute",
              end: 16,
              bottom: 16,
              flexDirection: "row",
              alignItems: "center",
              gap: 4,
              paddingHorizontal: 8,
              paddingVertical: 2,
              borderWidth: 2.5,
              borderRadius: 5,
              borderColor: success,
              opacity: torn ? 1 : 0,
              transform: [{ rotate: "-8deg" }, { scale: torn || still ? 1 : 1.5 }],
            },
          ]}
        >
          <IconCheck color={success} size={16} strokeWidth={3} />
          {torn && (
            <Text style={[letters(t, { size: 14, weight: "800" }), { color: success }]}>
              {done}
            </Text>
          )}
        </Animated.View>
      </View>
      <View style={{ height: STUB }}>
        <GestureDetector gesture={pan} touchAction="none">
          <Animated.View
            pointerEvents={torn ? "none" : "auto"}
            accessibilityElementsHidden={torn}
            importantForAccessibility={torn ? "no-hide-descendants" : "auto"}
            aria-hidden={torn}
            style={[{ height: STUB, transformOrigin: t.rtl ? "right top" : "left top" }, stub]}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${action}. ${hint}`}
              aria-disabled={disabled || torn || undefined}
              disabled={disabled || torn}
              onPress={tear}
              style={[
                {
                  height: STUB,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                  paddingStart: 20,
                  paddingEnd: 20,
                  paddingTop: 6,
                },
                web({ outlineColor: t.colors.ring, userSelect: "none", cursor: "grab" }),
              ]}
            >
              <Svg
                width={width}
                height={STUB}
                style={{ position: "absolute", top: 0, left: 0 }}
                aria-hidden
              >
                <Path d={torn ? ragged(width) : holed(width)} fill={paper} />
              </Svg>
              <View style={{ flexShrink: 1, gap: 2, opacity: disabled ? 0.55 : 1 }}>
                <Text style={letters(t, { size: 16, weight: "800", ink: "cardForeground" })}>
                  {action}
                </Text>
                <Text style={letters(t, { size: 12, weight: "500", ink: "mutedForeground" })}>
                  {hint}
                </Text>
              </View>
              <View
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 18,
                  borderWidth: 2,
                  borderColor: t.colors.input,
                  alignItems: "center",
                  justifyContent: "center",
                  opacity: disabled ? 0.4 : 1,
                }}
              >
                <IconArrowDown color={t.colors.cardForeground} size={20} strokeWidth={2.4} />
              </View>
            </Pressable>
          </Animated.View>
        </GestureDetector>
      </View>
    </View>
  );
}
