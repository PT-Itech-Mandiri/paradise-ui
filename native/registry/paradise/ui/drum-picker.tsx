import * as React from "react";
import { type StyleProp, StyleSheet, Text, View, type ViewStyle } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  type SharedValue,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { useKept } from "@/registry/paradise/lib/children";
import { feel } from "@/registry/paradise/lib/feel";
import { housingOf, roundOf } from "@/registry/paradise/lib/paint";
import { DrumShade } from "@/registry/paradise/lib/shade";
import { bounce, thrown } from "@/registry/paradise/lib/spring";
import { letters, useTheme, web } from "@/registry/paradise/lib/theme";

export type DrumColumn = {
  id: string;
  label: string;
  options: readonly { value: string; label: string }[];
  /** Wider for words. */
  wide?: boolean;
};
const ROLL = { stiffness: 210, damping: 24 };
/** Height of a line where it is nearest, and how far apart two lines are on the drum, in degrees. */
const LINE = 38;
const APART = 27;
const R = LINE / ((APART * Math.PI) / 180);
const HIGH = Math.round(R * 2 * Math.sin((66 * Math.PI) / 180));
const tick = () => feel("tick");

function Line({
  index,
  at,
  children,
}: {
  index: number;
  at: SharedValue<number>;
  children: string;
}) {
  const t = useTheme();
  const place = useAnimatedStyle(() => {
    const deg = (index - at.get()) * APART;
    if (Math.abs(deg) > 84)
      return { opacity: 0, transform: [{ translateY: 0 }, { scaleX: 1 }, { scaleY: 1 }] };
    const a = (deg * Math.PI) / 180;
    return {
      opacity: 0.18 + 0.82 * Math.max(0, Math.cos(a)) ** 2.4,
      transform: [
        { translateY: Math.sin(a) * R },
        { scaleX: 0.86 + Math.cos(a) * 0.14 },
        { scaleY: Math.cos(a) },
      ],
    };
  });
  return (
    <Animated.View
      style={[
        {
          position: "absolute",
          start: 0,
          end: 0,
          top: (HIGH - LINE) / 2,
          height: LINE,
          alignItems: "center",
          justifyContent: "center",
        },
        place,
      ]}
    >
      <Text
        numberOfLines={1}
        // The lines of a drum have one height. A screen reader says them too.
        allowFontScaling={false}
        style={[
          letters(t, { size: 20, weight: "800", lead: 1.3 }),
          { color: "#f4efe6", fontVariant: ["tabular-nums"] },
        ]}
      >
        {children}
      </Text>
    </Animated.View>
  );
}
function Drum({
  column,
  value,
  onPick,
  disabled,
}: {
  column: DrumColumn;
  value: string;
  onPick: (value: string) => void;
  disabled: boolean;
}) {
  const t = useTheme();
  const { still } = t;
  const { options, label, wide } = column;
  const last = options.length - 1;
  const chosen = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );
  const at = useSharedValue(chosen);
  const held = useSharedValue(false);
  const moved = useSharedValue(false);
  const from = useSharedValue(chosen);
  const time = useSharedValue(0);
  React.useEffect(() => {
    if (!held.get()) at.set(bounce(chosen, ROLL, still));
  }, [chosen, still, at, held]);
  const pick = (i: number) => {
    const o = options[i];
    if (o && o.value !== value) onPick(o.value);
  };
  useAnimatedReaction(
    () => Math.round(at.get()),
    (now, before) => {
      if (before !== null && now !== before && now >= 0 && now <= last) scheduleOnRN(tick);
    },
  );
  const pan = usePanGesture({
    enabled: !disabled,
    minDistance: 4,
    onBegin: () => {
      "worklet";
      // A finger on a running drum stops it.
      held.set(true);
      moved.set(false);
      from.set(at.get());
      at.set(at.get());
    },
    onActivate: () => {
      "worklet";
      moved.set(true);
    },
    onUpdate: (e) => {
      "worklet";
      time.set(Date.now());
      const raw = from.get() - e.translationY / LINE;
      const over = raw < 0 ? raw : raw > last ? raw - last : 0;
      at.set(raw - over * 0.68);
    },
    onFinalize: (e) => {
      "worklet";
      held.set(false);
      const speed = thrown((e as unknown as { velocityY?: number }).velocityY ?? 0, time);
      const off = e.y - HIGH / 2;
      // Thrown it runs out. A tap on a line above or below brings that one to the middle.
      const to = moved.get()
        ? at.get() - (speed / LINE) * 0.17
        : Math.round(at.get()) +
          (Math.abs(off) < LINE * 0.6 ? 0 : Math.sign(off) * (Math.abs(off) > LINE * 1.35 ? 2 : 1));
      const end = Math.max(0, Math.min(last, Math.round(to)));
      at.set(bounce(end, ROLL, still));
      scheduleOnRN(pick, end);
    },
  });
  const go = (by: number) => pick(Math.max(0, Math.min(last, chosen + by)));
  return (
    <View style={{ alignItems: "center", gap: 6, flexShrink: 1 }}>
      <Text
        accessible={false}
        importantForAccessibility="no"
        maxFontSizeMultiplier={1.4}
        style={[letters(t, { size: 12, weight: "700" }), { opacity: 0.8 }]}
      >
        {label}
      </Text>
      <GestureDetector gesture={pan} touchAction="none">
        <View
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel={label}
          aria-valuemin={0}
          aria-valuemax={last}
          aria-valuenow={chosen}
          aria-valuetext={options[chosen]?.label}
          aria-disabled={disabled || undefined}
          accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
          onAccessibilityAction={(e) =>
            !disabled && go(e.nativeEvent.actionName === "increment" ? 1 : -1)
          }
          {...web({
            role: "spinbutton",
            tabIndex: disabled ? -1 : 0,
            onKeyDown: (e: { key: string; preventDefault: () => void }) => {
              const by = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
              if (by === undefined || disabled) return;
              e.preventDefault();
              go(by);
            },
          })}
          style={[
            {
              width: wide ? 124 : 68,
              height: HIGH,
              overflow: "hidden",
              borderRadius: roundOf(t, 0.8, 3, 9),
              backgroundColor: "#23211f",
            },
            web({
              outlineColor: t.colors.ring,
              outlineOffset: 3,
              userSelect: "none",
              cursor: "grab",
            }),
          ]}
        >
          {options.map((o, i) => (
            <Line key={o.value} index={i} at={at}>
              {o.label}
            </Line>
          ))}
          <DrumShade top={0.75} foot={0.68} from={0.38} to={0.64} />
          <View
            pointerEvents="none"
            style={[
              StyleSheet.absoluteFill,
              {
                borderRadius: roundOf(t, 0.8, 3, 9),
                boxShadow: "inset 0px 3px 4px 0px rgba(0, 0, 0, 0.6)",
              },
            ]}
          />
        </View>
      </GestureDetector>
    </View>
  );
}
/** Drums in a housing, for a time, a date or a size. Throw one and it runs out and stops on a line. */
export function DrumPicker<Id extends string>({
  label,
  columns,
  value: given,
  defaultValue,
  onValueChange,
  disabled = false,
  style,
}: {
  label: string;
  columns: readonly (DrumColumn & { id: Id })[];
  value?: Record<Id, string>;
  defaultValue: Record<Id, string>;
  onValueChange?: (value: Record<Id, string>) => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const [value, set] = useKept(given, defaultValue, onValueChange);
  // Two drums can stop in the same moment. The second has to know what the first said.
  const now = React.useRef(value);
  React.useLayoutEffect(() => {
    now.current = value;
  });
  const arrow = {
    width: 0,
    height: 0,
    borderTopWidth: 7,
    borderBottomWidth: 7,
    borderTopColor: "transparent",
    borderBottomColor: "transparent",
  } as const;
  return (
    <View
      accessibilityLabel={label}
      {...web({ role: "group" })}
      style={[
        {
          ...housingOf(t).plate,
          // Hours stand before minutes in every language.
          direction: "ltr",
          flexDirection: "row",
          alignSelf: "flex-start",
          justifyContent: "center",
          gap: 8,
          maxWidth: "100%",
          paddingHorizontal: 20,
          paddingTop: 12,
          paddingBottom: 16,
          borderRadius: roundOf(t, 1.2, 4, 14),
          opacity: disabled ? 0.5 : 1,
        },
        style,
      ]}
    >
      {columns.map((c) => (
        <Drum
          key={c.id}
          column={c}
          value={value[c.id]}
          disabled={disabled}
          onPick={(v) => {
            now.current = { ...now.current, [c.id]: v };
            set(now.current);
          }}
        />
      ))}
      {/* Two pointers on the housing say which line counts. */}
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          left: 4,
          right: 4,
          bottom: 16,
          height: HIGH,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <View style={{ ...arrow, borderLeftWidth: 10, borderLeftColor: t.colors.primary }} />
        <View style={{ ...arrow, borderRightWidth: 10, borderRightColor: t.colors.primary }} />
      </View>
    </View>
  );
}
