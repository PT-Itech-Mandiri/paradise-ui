import * as React from "react";
import {
  AccessibilityInfo,
  type LayoutRectangle,
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";
import { useKept } from "@/registry/paradise/lib/children";
import { feel } from "@/registry/paradise/lib/feel";
import { DEEP, housingOf, paintOf, roundOf, type Tone } from "@/registry/paradise/lib/paint";
import { bounce, OUT } from "@/registry/paradise/lib/spring";
import { letters, useTheme, web } from "@/registry/paradise/lib/theme";

export type StampOption<Value extends string> = {
  value: Value;
  /** On the stamp: "Approve". */
  label: string;
  /** What it leaves on the paper: "APPROVED". */
  mark: string;
  tone?: Tone;
};
/** Ink on paper: always a little darker than the paint, and lighter on a dark page. */
const INK: Partial<Record<Tone, readonly [light: string, dark: string]>> = {
  red: ["#b3141c", "#ff8a85"],
  teal: ["#1b625f", "#6ccbc2"],
  navy: ["#22426f", "#9bbeec"],
};
const CARRY = { stiffness: 340, damping: 30 };
const JOLT = { stiffness: 900, damping: 22 };
/** The way to the paper, the blow, and how long it stays there. */
const GO = 300;
const HIT = 80;
const REST = 120;

/** One stamp on its rest: it goes to the paper, comes down, and goes back. */
function Stamp<Value extends string>({
  option,
  chosen,
  disabled,
  flying,
  field,
  onPick,
  onHit,
}: {
  option: StampOption<Value>;
  chosen: boolean;
  disabled: boolean;
  /** One of them is on its way. Touching any of them does nothing until it has come down. */
  flying: boolean;
  /** The middle of the field on the paper, measured from the housing. */
  field: { x: number; y: number };
  onPick: () => boolean;
  onHit: () => void;
}) {
  const t = useTheme();
  const { still } = t;
  const paint = paintOf(t, option.tone ?? "navy");
  const [box, setBox] = React.useState<LayoutRectangle | null>(null);
  const go = useSharedValue(0);
  const up = useSharedValue(0);
  const x = box ? field.x - box.x - box.width / 2 : 0;
  const y = box ? field.y - box.y - box.height + 18 : 0;
  const body = useAnimatedStyle(() => ({
    transform: [
      { translateX: x * go.get() },
      { translateY: y * go.get() - up.get() * 26 },
      { rotate: `${-6 * go.get()}deg` },
    ],
  }));
  const shadow = useAnimatedStyle(() => ({
    opacity: 1 - up.get() * 0.45,
    transform: [
      { translateX: x * go.get() + up.get() * 6 },
      { translateY: y * go.get() + up.get() * 5 },
      { scale: 1 - up.get() * 0.1 },
    ],
  }));
  const pick = () => {
    if (flying) return;
    if (!onPick()) {
      up.set(bounce(0, CARRY, still));
      return;
    }
    if (still || !box) {
      onHit();
      return;
    }
    go.set(
      withSequence(
        withTiming(1, { duration: GO, easing: OUT }),
        withDelay(HIT + REST, withTiming(0, { duration: 380, easing: OUT })),
      ),
    );
    up.set(
      withSequence(
        withTiming(1, { duration: GO, easing: OUT }),
        withTiming(0, { duration: HIT }, (finished) => {
          "worklet";
          if (finished) scheduleOnRN(onHit);
        }),
        withDelay(REST, withTiming(0.8, { duration: 160, easing: OUT })),
        withTiming(0, { duration: 260, easing: OUT }),
      ),
    );
  };
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={option.label}
      aria-checked={chosen}
      disabled={disabled}
      aria-disabled={disabled || undefined}
      onLayout={(e) => setBox(e.nativeEvent.layout)}
      onPressIn={() => {
        if (flying || go.get() > 0.01) return;
        up.set(bounce(0.3, CARRY, still));
        feel("up");
      }}
      onPressOut={() => {
        if (!flying && go.get() < 0.01 && up.get() <= 0.35) up.set(bounce(0, CARRY, still));
      }}
      onPress={pick}
      style={[
        {
          width: 96,
          minHeight: 104,
          alignItems: "center",
          justifyContent: "flex-end",
          opacity: disabled ? 0.5 : 1,
        },
        web({ outlineColor: t.colors.ring, outlineOffset: 3 }),
      ]}
    >
      {/* The dent it rests in */}
      <View
        style={{
          position: "absolute",
          start: 4,
          end: 4,
          bottom: 25,
          height: 12,
          borderRadius: 4,
          backgroundColor: housingOf(t).slot,
          boxShadow: DEEP,
        }}
      />
      <Animated.View
        style={[
          {
            position: "absolute",
            start: 12,
            end: 12,
            bottom: 30,
            height: 12,
            borderRadius: 6,
            backgroundColor: t.mode === "dark" ? "rgba(0, 0, 0, 0.45)" : "rgba(0, 0, 0, 0.22)",
            boxShadow: `0px 5px 9px 0px rgba(0, 0, 0, ${t.mode === "dark" ? 0.65 : 0.3})`,
          },
          shadow,
        ]}
      />
      <Animated.View
        style={[{ position: "absolute", start: 0, end: 0, bottom: 30, alignItems: "center" }, body]}
      >
        <View
          style={{
            zIndex: 1,
            width: 42,
            height: 30,
            borderTopLeftRadius: 18,
            borderTopRightRadius: 18,
            borderBottomLeftRadius: 14,
            borderBottomRightRadius: 14,
            backgroundColor: paint.cap,
            boxShadow: `inset 0px -7px 0px -1px ${paint.dim}, inset 0px 1px 0px 0px ${paint.rim}`,
          }}
        />
        <View style={{ marginTop: -5, width: 18, height: 13, backgroundColor: paint.wall }} />
        <View
          style={{
            width: 82,
            height: 21,
            borderTopLeftRadius: 5,
            borderTopRightRadius: 5,
            backgroundColor: paint.cap,
            boxShadow: `inset 0px 1px 0px 0px ${paint.rim}`,
          }}
        />
        <View style={{ width: 82, height: 7, backgroundColor: paint.wall }} />
        <View
          style={{
            width: 76,
            height: 4,
            borderBottomLeftRadius: 2,
            borderBottomRightRadius: 2,
            backgroundColor: "#2b2927",
          }}
        />
      </Animated.View>
      <Text
        numberOfLines={1}
        maxFontSizeMultiplier={1.4}
        style={letters(t, { size: 13, weight: "700", lead: 1.54 })}
      >
        {option.label}
      </Text>
    </Pressable>
  );
}
/**
 * Yes or no as it is done at a desk: stamps on their rest and a field on the paper. The stamp comes down on the field and leaves its
 * mark, with who and when. The other one replaces it.
 */
export function StampPad<Value extends string>({
  label,
  options,
  value: given,
  defaultValue = null,
  onValueChange,
  by,
  on,
  empty = "Not decided yet",
  disabled = false,
  style,
}: {
  label: string;
  options: readonly StampOption<Value>[];
  value?: Value | null;
  defaultValue?: Value | null;
  onValueChange?: (value: Value | null) => void;
  /** Who stamps, under the mark. */
  by?: string;
  /** The day, under the mark. */
  on?: string;
  empty?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const { still } = t;
  const [value, set] = useKept<Value | null>(given, defaultValue, onValueChange);
  // The mark is there when the stamp has come down, not when it was picked.
  const [flying, setFlying] = React.useState<{ from: Value | null } | null>(null);
  const seen = flying ? flying.from : value;
  const shown = options.find((o) => o.value === seen);
  const [paper, setPaper] = React.useState<LayoutRectangle | null>(null);
  const [field, setField] = React.useState<LayoutRectangle | null>(null);
  const [row, setRow] = React.useState<LayoutRectangle | null>(null);
  const jolt = useSharedValue(0);
  const shake = useAnimatedStyle(() => ({
    transform: [{ translateY: jolt.get() * 3 }, { rotate: `${jolt.get() * -0.25}deg` }],
  }));
  const middle = {
    x: (paper?.x ?? 0) + (field?.x ?? 0) + (field?.width ?? 0) / 2 - (row?.x ?? 0),
    y: (paper?.y ?? 0) + (field?.y ?? 0) + (field?.height ?? 0) / 2 - (row?.y ?? 0),
  };
  return (
    <View
      style={[
        {
          ...housingOf(t).plate,
          alignSelf: "flex-start",
          maxWidth: "100%",
          gap: 12,
          padding: 16,
          borderRadius: roundOf(t, 1.2, 4, 14),
        },
        style,
      ]}
    >
      <Animated.View
        onLayout={(e) => setPaper(e.nativeEvent.layout)}
        style={[
          {
            minWidth: 208,
            borderRadius: 3,
            paddingHorizontal: 16,
            paddingTop: 12,
            paddingBottom: 16,
            backgroundColor: t.colors.card,
            boxShadow: "0px 1px 3px 0px rgba(0, 0, 0, 0.22)",
          },
          shake,
        ]}
      >
        <Text style={letters(t, { size: 14, weight: "700", ink: "cardForeground" })}>{label}</Text>
        <View
          accessible
          accessibilityLabel={shown ? [shown.mark, by, on].filter(Boolean).join(", ") : empty}
          onLayout={(e) => setField(e.nativeEvent.layout)}
          style={{
            marginTop: 10,
            height: 86,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 3,
            borderWidth: 1.5,
            borderStyle: "dashed",
            borderColor: t.colors.input,
          }}
        >
          {shown ? (
            <Mark key={shown.value} option={shown} foot={[by, on].filter(Boolean).join(", ")} />
          ) : (
            <Text style={letters(t, { size: 12, weight: "500", ink: "mutedForeground" })}>
              {empty}
            </Text>
          )}
        </View>
      </Animated.View>
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={label}
        onLayout={(e) => setRow(e.nativeEvent.layout)}
        style={{ flexDirection: "row", justifyContent: "center", gap: 16 }}
      >
        {options.map((o) => (
          <Stamp
            key={o.value}
            option={o}
            chosen={o.value === value}
            disabled={disabled}
            flying={flying !== null}
            field={middle}
            onPick={() => {
              if (o.value === value) return false;
              setFlying({ from: value });
              set(o.value);
              return true;
            }}
            onHit={() => {
              setFlying(null);
              feel("stamp");
              jolt.set(bounce(0, JOLT, still, 46));
              AccessibilityInfo.announceForAccessibility(`${label}: ${o.mark}`);
            }}
          />
        ))}
      </View>
    </View>
  );
}
/** Specks where the ink did not reach, the same ones for the same word. */
function specks(word: string) {
  let n = Array.from(word).reduce((s, c) => (s * 31 + (c.codePointAt(0) ?? 0)) >>> 0, 7);
  const next = () => {
    n = (n * 1103515245 + 12345) >>> 0;
    return (n >>> 8) / 0xffffff;
  };
  return Array.from({ length: 120 }, (_, i) => ({
    id: i,
    x: next() * 190,
    y: next() * 74,
    r: 0.35 + next() ** 3 * 1.1,
  }));
}
function Mark<Value extends string>({
  option,
  foot,
}: {
  option: StampOption<Value>;
  foot: string;
}) {
  const t = useTheme();
  const pair = INK[option.tone ?? "navy"];
  const ink = pair ? pair[t.mode === "dark" ? 1 : 0] : t.colors.foreground;
  const word = option.mark.toUpperCase();
  const size = Math.min(23, 190 / Math.max(6, word.length));
  const dots = React.useMemo(() => specks(word), [word]);
  return (
    <View
      style={{
        position: "absolute",
        width: 184,
        height: 70,
        padding: 2.5,
        borderRadius: 8,
        borderWidth: 3.6,
        borderColor: ink,
        transform: [{ rotate: "-6deg" }],
      }}
    >
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 3.5,
          borderWidth: 1.2,
          borderColor: ink,
        }}
      >
        <Text
          allowFontScaling={false}
          style={[letters(t, { size, weight: "800", lead: 1.15, track: 0.06 }), { color: ink }]}
        >
          {word}
        </Text>
        {foot !== "" && (
          <Text
            allowFontScaling={false}
            numberOfLines={1}
            style={[letters(t, { size: 10.5, weight: "700", lead: 1.3 }), { color: ink }]}
          >
            {foot}
          </Text>
        )}
      </View>
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { margin: -4 }]}>
        <Svg width="100%" height="100%" viewBox="0 0 190 74">
          {dots.map((d) => (
            <Circle key={d.id} cx={d.x} cy={d.y} r={d.r} fill={t.colors.card} />
          ))}
        </Svg>
      </View>
    </View>
  );
}
