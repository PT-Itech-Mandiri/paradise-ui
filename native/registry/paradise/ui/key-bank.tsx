import * as React from "react";
import { Pressable, type StyleProp, Text, View, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { dressed } from "@/registry/paradise/lib/children";
import { feel } from "@/registry/paradise/lib/feel";
import { focusRing } from "@/registry/paradise/lib/machine";
import { capOf, DEEP, housingOf, paintOf, roundOf, type Tone } from "@/registry/paradise/lib/paint";
import { bounce, SPRINGS } from "@/registry/paradise/lib/spring";
import { letters, moves, useTheme } from "@/registry/paradise/lib/theme";

export type KeyOption<Value extends string> = {
  value: Value;
  label: string;
  icon?: React.ReactNode;
  iconOnly?: boolean;
  disabled?: boolean;
};
/** How far in a key stays that is caught, of its whole depth. */
const CAUGHT = 0.64;
const DEPTH = 7;
const HIGH = 44;

function Key({
  option,
  on,
  tone,
  multiple,
  disabled,
  onPress,
}: {
  option: KeyOption<string>;
  on: boolean;
  tone: Tone;
  multiple: boolean;
  disabled: boolean;
  onPress: () => void;
}) {
  const t = useTheme();
  const { still } = t;
  const rest = on ? CAUGHT : 0;
  const at = useSharedValue(rest);
  const held = React.useRef(false);
  const off = disabled || Boolean(option.disabled);
  React.useEffect(() => {
    if (!held.current) at.set(bounce(rest, SPRINGS.pop, still));
  }, [rest, still, at]);
  const top = useAnimatedStyle(() => ({ transform: [{ translateY: at.get() * DEPTH }] }));
  const key = paintOf(t, "cream");
  const round = roundOf(t, 0.85, 3, 9);
  const light = { position: "absolute", width: 16, height: 3, borderRadius: 2 } as const;
  return (
    <Pressable
      accessibilityRole={multiple ? "button" : "radio"}
      accessibilityLabel={option.label}
      {...(multiple ? { "aria-selected": on } : { "aria-checked": on })}
      aria-disabled={off || undefined}
      disabled={off}
      onPressIn={() => {
        held.current = true;
        at.set(bounce(1, SPRINGS.press, still));
        feel("down");
      }}
      onPressOut={() => {
        held.current = false;
        at.set(bounce(rest, SPRINGS.pop, still));
      }}
      onPress={onPress}
      // What goes under the edge of the tray is out of sight, so a caught key really stands lower.
      style={[
        {
          flexGrow: 1,
          flexShrink: 1,
          paddingBottom: DEPTH,
          overflow: "hidden",
          borderRadius: round,
          opacity: option.disabled ? 0.45 : 1,
        },
        focusRing(t),
      ]}
    >
      <Animated.View
        style={[
          {
            height: HIGH,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            paddingHorizontal: 14,
            borderRadius: round,
            ...capOf(key, DEPTH),
          },
          top,
        ]}
      >
        {/* The lamp in the key */}
        <View
          style={{
            position: "absolute",
            start: 10,
            end: 10,
            top: 5,
            height: 3,
            alignItems: "center",
          }}
        >
          <View style={[light, { backgroundColor: "rgba(0, 0, 0, 0.22)" }]} />
          <Animated.View
            style={[
              light,
              { backgroundColor: paintOf(t, tone).cap },
              moves(t, ["opacity"]),
              { opacity: on ? 1 : 0 },
            ]}
          />
        </View>
        {option.icon &&
          dressed(option.icon, { color: key.on, size: 18, text: letters(t, { size: 13 }) })}
        {!option.iconOnly && (
          <Text
            numberOfLines={1}
            maxFontSizeMultiplier={1.4}
            style={[
              letters(t, { size: 13, weight: "700" }),
              { color: key.on, flexShrink: 1, paddingTop: 4, opacity: on ? 1 : 0.85 },
            ]}
          >
            {option.label}
          </Text>
        )}
      </Animated.View>
    </Pressable>
  );
}

/**
 * Keys side by side in one slot. As a choice of one they are locked to each other, as on an old radio: the one that goes in
 * throws the other out. With `multiple` every key is caught and let out by itself.
 */
export function KeyBank<Value extends string>({
  label,
  options,
  value: given,
  defaultValue,
  onValueChange,
  multiple = false,
  tone = "red",
  disabled = false,
  style,
}: {
  label: string;
  options: readonly KeyOption<Value>[];
  /** The keys that are in. Without `multiple` there is always one. */
  value?: readonly Value[];
  defaultValue?: readonly Value[];
  onValueChange?: (value: Value[]) => void;
  multiple?: boolean;
  tone?: Tone;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const [own, setOwn] = React.useState<readonly Value[]>(
    () => defaultValue ?? (multiple || !options[0] ? [] : [options[0].value]),
  );
  const value = given ?? own;
  const press = (key: Value) => {
    const on = value.includes(key);
    // A bank of one never stands empty: the last key cannot be pulled out.
    if (!multiple && on) return feel("stop");
    const next = !multiple ? [key] : on ? value.filter((v) => v !== key) : [...value, key];
    feel(on ? "off" : "on");
    if (given === undefined) setOwn(next);
    onValueChange?.(next);
  };
  return (
    <View
      role={multiple ? "group" : "radiogroup"}
      aria-label={label}
      style={[
        {
          flexDirection: "row",
          alignSelf: "flex-start",
          maxWidth: "100%",
          gap: 2,
          padding: 4,
          paddingBottom: 0,
          borderRadius: roundOf(t, 1.2, 4, 13),
          backgroundColor: housingOf(t).slot,
          boxShadow: DEEP,
          opacity: disabled ? 0.5 : 1,
        },
        style,
      ]}
    >
      {options.map((o) => (
        <Key
          key={o.value}
          option={o}
          on={value.includes(o.value)}
          tone={tone}
          multiple={multiple}
          disabled={disabled}
          onPress={() => press(o.value)}
        />
      ))}
    </View>
  );
}
