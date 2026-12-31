import * as React from "react";
import { type StyleProp, Text, View, type ViewProps, type ViewStyle } from "react-native";
import Animated from "react-native-reanimated";
import { dressed, useKept, wordsOf } from "@/registry/paradise/lib/children";
import { feel } from "@/registry/paradise/lib/feel";
import { Press } from "@/registry/paradise/lib/press";
import { letters, moves, useTheme } from "@/registry/paradise/lib/theme";
import { useField } from "@/registry/paradise/ui/field";

const Group = React.createContext<{
  value: unknown;
  set: (value: unknown) => void;
  disabled: boolean;
} | null>(null);
function useGroup() {
  const c = React.use(Group);
  if (!c) throw new Error("This belongs inside a RadioGroup");
  return c;
}
/** One of a few, all in sight. */
export function RadioGroup<Value>({
  value,
  defaultValue,
  onValueChange,
  disabled = false,
  style,
  ...props
}: ViewProps & {
  value?: Value;
  defaultValue?: Value;
  onValueChange?: (value: Value) => void;
  disabled?: boolean;
}) {
  const [now, set] = useKept<unknown>(value, defaultValue, (v) => onValueChange?.(v as Value));
  return (
    <Group value={{ value: now, set, disabled }}>
      <View accessibilityRole="radiogroup" style={[{ gap: 10 }, style]} {...props} />
    </Group>
  );
}
/** The press of one choice. What is on stays on. */
function useChoice(value: unknown) {
  const c = useGroup();
  const on = c.value === value;
  const choose = () => {
    if (on) return;
    feel("tick");
    c.set(value);
  };
  return { on, choose, off: c.disabled };
}
export function RadioItem<Value>({
  value,
  disabled,
  invalid,
  accessibilityLabel,
  accessibilityHint,
  style,
}: {
  value: Value;
  disabled?: boolean;
  invalid?: boolean;
  /** Not needed inside a `FieldItem` with a `FieldLabel`. */
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const { on, choose, off } = useChoice(value);
  const field = useField({
    accessibilityLabel,
    accessibilityHint,
    invalid,
    disabled: disabled ?? (off || undefined),
  });
  const size = t.size.fsControl * 1.35;
  React.useEffect(() => {
    if (field.press) field.press.current = choose;
  });
  return (
    <Press
      accessibilityRole="radio"
      aria-checked={on}
      {...field.props}
      disabled={field.disabled}
      height={size}
      shifts={false}
      onPress={choose}
      look={{ borderColor: on ? t.colors.primary : t.colors.foreground }}
      style={[
        {
          width: size,
          height: size,
          flexShrink: 0,
          alignItems: "center",
          justifyContent: "center",
          borderRadius: size,
          borderWidth: t.line.control,
          borderColor: field.invalid
            ? t.colors.destructive
            : on
              ? t.colors.primary
              : t.colors.input,
          backgroundColor: on ? t.colors.primary : t.colors.card,
          boxShadow: t.shadow.well,
        },
        style,
      ]}
    >
      <Animated.View
        style={[
          moves(t, ["opacity", "transform"]),
          {
            width: size * 0.4,
            height: size * 0.4,
            borderRadius: size,
            backgroundColor: t.colors.primaryForeground,
            opacity: on ? 1 : 0,
            transform: [{ scale: on ? 1 : 0 }],
          },
        ]}
      />
    </Press>
  );
}
/** A choice as a whole card, for two to four that need a line of explanation. */
export function RadioCard<Value>({
  value,
  title,
  icon,
  disabled,
  children,
  style,
}: {
  value: Value;
  title: string;
  icon?: React.ReactNode;
  disabled?: boolean;
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const { on, choose, off } = useChoice(value);
  return (
    <Press
      accessibilityRole="radio"
      aria-checked={on}
      accessibilityLabel={[title, wordsOf(children)].filter(Boolean).join(". ")}
      disabled={disabled ?? off}
      shifts={false}
      onPress={choose}
      look={{ backgroundColor: t.colors.accent }}
      style={[
        {
          flexDirection: "row",
          alignItems: "flex-start",
          gap: 12,
          padding: 14,
          borderRadius: Math.min(t.radius.box, 14),
          borderWidth: t.line.control,
          borderColor: on ? t.colors.link : t.colors.edge,
          backgroundColor: t.colors.card,
          boxShadow: `inset 0px 0px 0px ${on ? 1 : 0}px ${t.colors.link}`,
        },
        style,
      ]}
    >
      {icon && (
        <View style={{ marginTop: 2 }}>
          {dressed(icon, {
            color: on ? t.colors.link : t.colors.mutedForeground,
            size: 22,
            text: letters(t),
          })}
        </View>
      )}
      <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
        <Text style={letters(t, { size: t.size.fsControl, weight: "600", lead: 1.5 })}>
          {title}
        </Text>
        {children && (
          <Text style={letters(t, { size: t.size.fsSmall, ink: "mutedForeground", lead: 1.5 })}>
            {children}
          </Text>
        )}
      </View>
      <View
        style={{
          marginTop: 2,
          width: 18,
          height: 18,
          borderRadius: 9,
          borderWidth: 1,
          alignItems: "center",
          justifyContent: "center",
          borderColor: on ? t.colors.link : t.colors.input,
          backgroundColor: on ? t.colors.link : "transparent",
        }}
      >
        {on && (
          <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: t.colors.card }} />
        )}
      </View>
    </Press>
  );
}
