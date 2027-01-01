import * as React from "react";
import { Pressable, type StyleProp, Text, View, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { useKept } from "@/registry/paradise/lib/children";
import { feel } from "@/registry/paradise/lib/feel";
import { DEEP, housingOf, paintOf, roundOf, type Tone } from "@/registry/paradise/lib/paint";
import { DrawnTick } from "@/registry/paradise/lib/push";
import { bounce, SPRINGS } from "@/registry/paradise/lib/spring";
import { letters, moves, TOUCH, useTheme, web } from "@/registry/paradise/lib/theme";

/** A key in a socket. It goes in when it is chosen and stays in, and the tick is drawn on it. */
export function PressCheckbox({
  label,
  tone = "teal",
  checked: given,
  defaultChecked = false,
  onCheckedChange,
  disabled = false,
  style,
}: {
  label: string;
  tone?: Tone;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const { still } = t;
  const [checked, set] = useKept(given, defaultChecked, onCheckedChange);
  const rest = checked ? 0.6 : 0;
  const at = useSharedValue(rest);
  const held = React.useRef(false);
  React.useEffect(() => {
    if (!held.current) at.set(bounce(rest, SPRINGS.pop, still));
  }, [rest, still, at]);
  const key = useAnimatedStyle(() => ({ transform: [{ translateY: at.get() * 6 }] }));
  const housing = housingOf(t);
  const top = (p: ReturnType<typeof paintOf>): ViewStyle => ({
    position: "absolute",
    inset: 0,
    borderRadius: roundOf(t, 0.85, 2, 8),
    backgroundColor: p.cap,
    boxShadow: `inset 0px 1px 0px 0px ${p.rim}, 0px 7px 0px 0px ${p.wall}`,
  });
  const chosen = paintOf(t, tone);
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityState={{ checked, disabled }}
      aria-checked={checked}
      disabled={disabled}
      onPressIn={() => {
        held.current = true;
        at.set(bounce(1, SPRINGS.press, still));
      }}
      onPressOut={() => {
        held.current = false;
        at.set(bounce(rest, SPRINGS.pop, still));
      }}
      onPress={() => {
        feel(checked ? "off" : "on");
        set(!checked);
      }}
      style={[
        {
          alignSelf: "flex-start",
          minHeight: TOUCH,
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
          opacity: disabled ? 0.5 : 1,
        },
        web({ outlineColor: t.colors.ring, outlineOffset: 3, userSelect: "none" }),
        style,
      ]}
    >
      <View
        aria-hidden
        style={{
          width: 34,
          height: 36,
          borderRadius: roundOf(t, 1, 4, 10),
          backgroundColor: housing.slot,
          boxShadow: DEEP,
        }}
      >
        {/* What goes below the edge of the socket is out of sight. */}
        <View
          style={{
            position: "absolute",
            start: 3,
            end: 3,
            top: 2,
            bottom: 3,
            overflow: "hidden",
            borderRadius: roundOf(t, 0.85, 2, 8),
          }}
        >
          <Animated.View
            style={[{ position: "absolute", start: 0, end: 0, top: 0, height: 25 }, key]}
          >
            <View style={top(paintOf(t, "cream"))} />
            <Animated.View
              style={[
                top(chosen),
                { alignItems: "center", justifyContent: "center", opacity: checked ? 1 : 0 },
                moves(t, ["opacity"]),
              ]}
            >
              <DrawnTick on={checked} color={chosen.on} />
            </Animated.View>
          </Animated.View>
        </View>
      </View>
      <Text style={[letters(t, { role: "body", weight: "600" }), { flexShrink: 1 }]}>{label}</Text>
    </Pressable>
  );
}
