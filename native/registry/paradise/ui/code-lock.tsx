import * as React from "react";
import {
  AccessibilityInfo,
  type StyleProp,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ViewStyle,
} from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path, Rect } from "react-native-svg";
import { feel } from "@/registry/paradise/lib/feel";
import { clamp, Fade } from "@/registry/paradise/lib/machine";
import { paintOf, roundOf, type Tone } from "@/registry/paradise/lib/paint";
import { bounce, SPRINGS } from "@/registry/paradise/lib/spring";
import { letters, moves, useTheme, web } from "@/registry/paradise/lib/theme";

const HIGH = 46;
/** A wheel with a blank and ten digits. */
const FACES = ["", "0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];
const place = (digit: string) => Math.max(0, FACES.indexOf(digit));

function Wheel({ digit, active, first }: { digit: string; active: boolean; first: boolean }) {
  const t = useTheme();
  const at = useSharedValue(place(digit));
  React.useEffect(() => {
    at.set(bounce(place(digit), SPRINGS.roll, t.still));
  }, [digit, t.still, at]);
  const strip = useAnimatedStyle(() => ({ transform: [{ translateY: -at.get() * HIGH }] }));
  return (
    <View
      style={{
        flex: 1,
        height: HIGH,
        overflow: "hidden",
        borderLeftWidth: first ? 0 : 2,
        borderColor: "rgba(0, 0, 0, 0.7)",
      }}
    >
      <Animated.View style={strip}>
        {FACES.map((f) => (
          <View
            key={f || "blank"}
            style={{ height: HIGH, alignItems: "center", justifyContent: "center" }}
          >
            {f ? (
              <Text
                allowFontScaling={false}
                style={[
                  letters(t, { size: 24, weight: "800" }),
                  { color: "#f4efe6", fontVariant: ["tabular-nums"] },
                ]}
              >
                {f}
              </Text>
            ) : (
              <View style={{ width: 12, height: 3, borderRadius: 2, backgroundColor: "#8a847b" }} />
            )}
          </View>
        ))}
      </Animated.View>
      <Animated.View
        style={[
          {
            position: "absolute",
            left: 8,
            right: 8,
            bottom: 5,
            height: 3,
            borderRadius: 2,
            backgroundColor: "#f0be00",
          },
          moves(t, ["opacity"]),
          { opacity: active ? 1 : 0 },
        ]}
      />
    </View>
  );
}

/**
 * A combination lock for a short code: a release, a PIN, a pickup number. Type it, paste it, or turn the wheels. The right
 * one lets the shackle jump open, a wrong one shakes the lock and turns it back.
 */
export function CodeLock({
  label,
  length = 4,
  check,
  onOpen,
  wrong = "That is not the code",
  right = "Open",
  tone = "navy",
  disabled = false,
  style,
}: {
  label: string;
  length?: number;
  /** Says whether the code is right. Ask the server here, never compare it in the app. */
  check: (code: string) => boolean | Promise<boolean>;
  onOpen?: (code: string) => void;
  wrong?: string;
  right?: string;
  tone?: Tone;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const { still } = t;
  const [code, setCode] = React.useState("");
  const [state, setState] = React.useState<"shut" | "asking" | "open" | "wrong">("shut");
  const [focused, setFocused] = React.useState(false);
  const [wide, setWide] = React.useState(0);
  const lift = useSharedValue(0);
  const shake = useSharedValue(0);
  const back = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  React.useEffect(() => () => clearTimeout(back.current), []);
  const ask = async (full: string) => {
    setState("asking");
    // A check that fails opens nothing.
    let ok = false;
    try {
      ok = await check(full);
    } catch {
      ok = false;
    }
    if (ok) {
      setState("open");
      lift.set(bounce(1, SPRINGS.pop, still));
      feel("success");
      AccessibilityInfo.announceForAccessibility(right);
      onOpen?.(full);
      return;
    }
    setState("wrong");
    feel("error");
    AccessibilityInfo.announceForAccessibility(wrong);
    if (!still)
      shake.set(withSequence(...[7, -6, 4, -2, 0].map((x) => withTiming(x, { duration: 60 }))));
    back.current = setTimeout(() => setCode(""), 520);
  };
  const change = (text: string) => {
    const next = text.replace(/\D/g, "").slice(0, length);
    if (next === code || state === "open" || state === "asking") return;
    clearTimeout(back.current);
    if (state === "wrong") setState("shut");
    setCode(next);
    feel("tick");
    if (next.length === length) void ask(next);
  };
  const turning = React.useRef({ i: 0, was: 0, code: "" });
  const pan = usePanGesture({
    runOnJS: true,
    enabled: !disabled && state !== "open" && state !== "asking",
    activeOffsetY: [-8, 8],
    onActivate: (e) => {
      const i = clamp(Math.floor((e.x / Math.max(1, wide)) * length), 0, length - 1);
      turning.current = { i, was: place(code[i] ?? "") || 1, code };
    },
    onUpdate: (e) => {
      const { i, was, code: now } = turning.current;
      if (i > now.length) return;
      const digit = String((((was - 1 - Math.round(e.translationY / 22)) % 10) + 10) % 10);
      if (now[i] === digit) return;
      const next = `${now.slice(0, i)}${digit}${now.slice(i + 1)}`;
      turning.current.code = next;
      clearTimeout(back.current);
      setState("shut");
      setCode(next);
      feel("tick");
    },
    onDeactivate: (e) => {
      const next = turning.current.code;
      if (!e.canceled && next.length === length) void ask(next);
    },
  });
  const words =
    state === "open" ? right : state === "wrong" ? wrong : state === "asking" ? "Checking" : label;
  const p = paintOf(t, tone);
  const shackle = useAnimatedStyle(() => ({ transform: [{ translateY: -lift.get() * 15 }] }));
  const body = useAnimatedStyle(() => ({ transform: [{ translateX: shake.get() }] }));
  const steel = t.mode === "dark" ? "#747981" : "#8b9098";
  return (
    <View
      style={[
        {
          width: Math.max(168, length * 42 + 28),
          alignItems: "center",
          opacity: disabled ? 0.5 : 1,
        },
        style,
      ]}
    >
      <View aria-hidden style={{ width: "100%", height: 66, alignItems: "center" }}>
        <Animated.View style={[{ position: "absolute", top: 17 }, shackle]}>
          <Svg width={90} height={62} viewBox="0 0 90 62">
            <Path
              d="M6.5 62V45a38.5 38.5 0 0 1 77 0v17"
              stroke={steel}
              strokeWidth={13}
              fill="none"
            />
            <Path
              d="M45 3.5A41.5 41.5 0 0 1 86.5 45v17"
              stroke="#000"
              strokeOpacity={0.18}
              strokeWidth={6}
              fill="none"
            />
            {/* The notch the bolt goes into, in sight once it is open */}
            <Rect x={71} y={42} width={6} height={7} rx={2} fill="#4b4f57" />
          </Svg>
        </Animated.View>
      </View>
      <Animated.View
        style={[
          {
            width: "100%",
            zIndex: 1,
            padding: 14,
            paddingBottom: 16,
            borderRadius: roundOf(t, 1.3, 5, 15),
            backgroundColor: p.cap,
            boxShadow: `inset 0px 1px 0px 0px ${p.rim}, 0px 7px 0px 0px ${p.wall}, 0px 10px 12px 0px rgba(0, 0, 0, 0.22)`,
          },
          body,
        ]}
      >
        <GestureDetector gesture={pan} touchAction="none">
          <View
            onLayout={(e) => setWide(e.nativeEvent.layout.width)}
            style={[
              {
                height: HIGH,
                flexDirection: "row",
                overflow: "hidden",
                // A number reads left to right in every language.
                direction: "ltr",
                borderRadius: roundOf(t, 0.7, 3, 8),
                backgroundColor: "#23211f",
              },
              web(focused ? { outlineStyle: "solid", outlineWidth: 3, outlineColor: p.on } : {}),
            ]}
          >
            {Array.from({ length }, (_, i) => (
              <Wheel
                // oxlint-disable-next-line react/no-array-index-key
                key={i}
                first={i === 0}
                digit={code[i] ?? ""}
                active={focused && state !== "open" && i === Math.min(code.length, length - 1)}
              />
            ))}
            <View
              pointerEvents="none"
              style={[
                StyleSheet.absoluteFill,
                {
                  boxShadow:
                    "inset 0px 8px 8px -4px rgba(0, 0, 0, 0.6), inset 0px -7px 8px -4px rgba(0, 0, 0, 0.5)",
                },
              ]}
            />
            <TextInput
              accessibilityLabel={label}
              accessibilityHint={state === "wrong" ? wrong : state === "open" ? right : undefined}
              keyboardType="number-pad"
              autoComplete="one-time-code"
              textContentType="oneTimeCode"
              maxLength={length}
              value={code}
              editable={!disabled && state !== "open" && state !== "asking"}
              onChangeText={change}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              caretHidden
              style={[
                StyleSheet.absoluteFill,
                // Almost unseen: a field that cannot be seen at all is not given a long press to paste into.
                { opacity: 0.02, color: "transparent", fontSize: 16, padding: 0 },
                web({ cursor: "pointer" }),
              ]}
            />
          </View>
        </GestureDetector>
        <View aria-hidden style={{ marginTop: 8, minHeight: 32, justifyContent: "center" }}>
          <Fade
            still={still}
            style={[
              letters(t, { size: 13, weight: "700", lead: 1.25 }),
              { color: p.on, textAlign: "center" },
            ]}
          >
            {words}
          </Fade>
        </View>
      </Animated.View>
    </View>
  );
}
