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
import { feel } from "@/registry/paradise/lib/feel";
import { clamp, Fade, focusRing } from "@/registry/paradise/lib/machine";
import { DEEP, housingOf, paintOf, roundOf } from "@/registry/paradise/lib/paint";
import { bounce } from "@/registry/paradise/lib/spring";
import { letters, moves, useTheme } from "@/registry/paradise/lib/theme";

export type Breaker = {
  id: string;
  label: string;
  /** What it feeds, or what it does. */
  note?: string;
  on: boolean;
  /** It threw itself: why, in a few words. The handle hangs in the middle until somebody resets it. */
  tripped?: string;
  disabled?: boolean;
};
const THROW = { stiffness: 900, damping: 48 };
const HELD = { stiffness: 1600, damping: 70 };
const WAY = 30;

function Handle({
  on,
  tripped,
  live,
  big,
  disabled = false,
  label,
  note,
  onThrow,
}: {
  on: boolean;
  tripped: boolean;
  live: boolean;
  big?: boolean;
  disabled?: boolean;
  label: string;
  note?: string;
  onThrow: (on: boolean) => void;
}) {
  const t = useTheme();
  const { still } = t;
  const rest = tripped ? 0.5 : on ? 1 : 0;
  const at = useSharedValue(rest);
  const to = React.useRef(rest);
  // A drag ends in a press in some browsers.
  const dragged = React.useRef(0);
  React.useEffect(() => {
    at.set(bounce(rest, THROW, still));
  }, [rest, still, at]);
  const checked = on && !tripped;
  const flip = (next: boolean) => {
    feel(next ? "on" : "off");
    // A tripped one has to go back to 0 first. One hand does both.
    if (tripped && !still)
      at.set(withSequence(bounce(0, HELD, false), bounce(next ? 1 : 0, THROW, false)));
    else at.set(bounce(next ? 1 : 0, THROW, still));
    onThrow(next);
  };
  const sign = t.rtl ? -1 : 1;
  const pan = usePanGesture({
    runOnJS: true,
    enabled: !disabled,
    activeOffsetX: [-4, 4],
    failOffsetY: [-12, 12],
    onActivate: () => {
      to.current = rest;
    },
    onUpdate: (e) => {
      to.current = clamp(rest + (e.translationX * sign) / WAY, 0, 1);
      at.set(bounce(to.current, HELD, still));
    },
    onDeactivate: (e) => {
      dragged.current = Date.now();
      const next = to.current > 0.5;
      if (e.canceled || (next === on && !tripped)) at.set(bounce(rest, THROW, still));
      else flip(next);
    },
  });
  const housing = housingOf(t);
  const paint = paintOf(t, big ? "red" : tripped ? "yellow" : "ink");
  const lever = useAnimatedStyle(() => {
    // Thrown over its middle: it stands up there and lies down at both ends.
    const m = at.get() * 2 - 1;
    const up = 1 - Math.min(1, m * m);
    return {
      transform: [
        { translateX: at.get() * WAY * sign },
        { translateY: -up * 2.5 },
        { scaleX: 1 - up * 0.14 },
      ],
    };
  });
  const dim = `${housing.onSlot}b3`;
  return (
    <GestureDetector gesture={pan} touchAction="pan-y">
      <Pressable
        accessibilityRole="switch"
        aria-checked={checked}
        accessibilityLabel={label}
        accessibilityHint={note}
        disabled={disabled}
        aria-disabled={disabled || undefined}
        onPress={() => {
          if (Date.now() - dragged.current > 250) flip(!checked);
        }}
        style={[
          {
            width: 74,
            height: 44,
            borderRadius: roundOf(t, 0.7, 3, 8),
            backgroundColor: housing.slot,
            boxShadow: DEEP,
          },
          focusRing(t),
        ]}
      >
        <View
          style={{
            position: "absolute",
            start: 11,
            top: 16,
            width: 3,
            height: 12,
            borderRadius: 2,
            backgroundColor: on && live && !tripped ? "#6fd394" : dim,
          }}
        />
        <View
          style={{
            position: "absolute",
            end: 8,
            top: 17,
            width: 10,
            height: 10,
            borderRadius: 5,
            borderWidth: 2,
            borderColor: tripped ? "#ff9a4d" : dim,
          }}
        />
        <Animated.View
          style={[
            moves(t, ["backgroundColor", "boxShadow"]),
            {
              position: "absolute",
              top: 5,
              start: 5,
              width: 34,
              height: 30,
              borderRadius: 5,
              backgroundColor: paint.cap,
              boxShadow: `inset 0px 1px 0px 0px ${paint.rim}, 0px 4px 0px 0px ${paint.wall}, 0px 6px 6px 0px rgba(0, 0, 0, 0.45)`,
            },
            lever,
          ]}
        >
          {[9, 22].map((x) => (
            <View
              key={x}
              style={{
                position: "absolute",
                top: 6,
                bottom: 6,
                start: x,
                width: 3,
                borderRadius: 2,
                backgroundColor: paint.wall,
              }}
            />
          ))}
        </Animated.View>
      </Pressable>
    </GestureDetector>
  );
}

/** Says it aloud when one throws itself. */
function useTrips(breakers: readonly Breaker[]) {
  const before = React.useRef<Set<string> | null>(null);
  React.useEffect(() => {
    const now = new Set(breakers.filter((b) => b.tripped).map((b) => b.id));
    for (const b of breakers) {
      if (!b.tripped || !before.current || before.current.has(b.id)) continue;
      feel("warning");
      AccessibilityInfo.announceForAccessibility(`${b.label} stopped: ${b.tripped}`);
    }
    before.current = now;
  }, [breakers]);
}

/**
 * Settings that are on or off, as a panel of breakers. One main breaker over all of them: off, the rest keep their place and
 * lose their light. A service that failed stands tripped in the middle and says why, until it is reset.
 */
export function BreakerPanel({
  label,
  breakers,
  onChange,
  main,
  onMainChange,
  mainLabel = "Everything",
  mainNote,
  disabled = false,
  style,
}: {
  label: string;
  breakers: readonly Breaker[];
  /** Called when one is thrown or reset. */
  onChange: (id: string, on: boolean) => void;
  /** Leave it away for a panel without a main breaker. */
  main?: boolean;
  onMainChange?: (on: boolean) => void;
  mainLabel?: string;
  mainNote?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const live = main ?? true;
  const housing = housingOf(t);
  const end = roundOf(t, 0.8, 3, 9);
  useTrips(breakers);
  const small = letters(t, { size: 12 });
  return (
    <View
      role="group"
      aria-label={label}
      style={[
        {
          ...housing.plate,
          width: "100%",
          maxWidth: 448,
          padding: 10,
          borderRadius: roundOf(t, 1.2, 4, 14),
          opacity: disabled ? 0.5 : 1,
        },
        style,
      ]}
    >
      {main !== undefined && (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 14,
            paddingHorizontal: 8,
            paddingVertical: 6,
            marginBottom: 8,
          }}
        >
          <Handle
            big
            on={main}
            live
            tripped={false}
            disabled={disabled}
            label={mainLabel}
            note={mainNote}
            onThrow={(on) => onMainChange?.(on)}
          />
          <View aria-hidden style={{ flex: 1 }}>
            <Text style={letters(t, { size: 14, weight: "800" })}>{mainLabel}</Text>
            {mainNote && (
              <Text numberOfLines={1} style={[small, { opacity: 0.75 }]}>
                {mainNote}
              </Text>
            )}
          </View>
        </View>
      )}
      <View style={{ gap: 3 }}>
        {breakers.map((b, i) => {
          const first = i === 0 ? end : 0;
          const last = i === breakers.length - 1 ? end : 0;
          return (
            <View
              key={b.id}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 14,
                minHeight: 66,
                padding: 8,
                backgroundColor: t.colors.card,
                borderTopStartRadius: first,
                borderTopEndRadius: first,
                borderBottomStartRadius: last,
                borderBottomEndRadius: last,
              }}
            >
              <Handle
                on={b.on}
                live={live}
                tripped={Boolean(b.tripped)}
                disabled={disabled || b.disabled}
                label={b.label}
                note={b.tripped ? `Stopped: ${b.tripped}` : b.note}
                onThrow={(on) => onChange(b.id, on)}
              />
              <View style={{ flex: 1, opacity: live ? 1 : 0.8 }}>
                <Text
                  numberOfLines={1}
                  style={letters(t, { size: 14, weight: "700", ink: "cardForeground" })}
                >
                  {b.label}
                </Text>
                {(b.tripped || b.note) && (
                  // Why it stopped must be readable in full
                  <Fade
                    still={t.still}
                    numberOfLines={b.tripped ? undefined : 1}
                    style={
                      b.tripped
                        ? letters(t, { size: 12, weight: "600", ink: "warning", lead: 1.2 })
                        : letters(t, { size: 12, ink: "mutedForeground" })
                    }
                  >
                    {b.tripped ? `Stopped: ${b.tripped}` : (b.note ?? "")}
                  </Fade>
                )}
              </View>
              {/* The lamp */}
              <View
                aria-hidden
                style={{
                  width: 10,
                  height: 10,
                  marginEnd: 6,
                  borderRadius: 5,
                  boxShadow: "inset 0px 1px 1px 0px rgba(0, 0, 0, 0.3)",
                  backgroundColor: b.tripped ? "#e8791f" : b.on && live ? "#3fae6c" : housing.tray,
                }}
              />
            </View>
          );
        })}
      </View>
    </View>
  );
}
