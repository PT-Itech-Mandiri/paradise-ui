import * as React from "react";
import { type StyleProp, View, type ViewProps, type ViewStyle } from "react-native";
import Animated from "react-native-reanimated";
import { useKept } from "@/registry/paradise/lib/children";
import { feel } from "@/registry/paradise/lib/feel";
import { IconCheck, IconMinus } from "@/registry/paradise/lib/icons";
import { Press } from "@/registry/paradise/lib/press";
import { moves, useTheme, web } from "@/registry/paradise/lib/theme";
import { useField } from "@/registry/paradise/ui/field";

const Group = React.createContext<{
  value: readonly string[];
  toggle: (value: string) => void;
  disabled: boolean;
} | null>(null);
/** On, off, or `indeterminate` when only some of what is under it are on. In a group it needs a `value`. */
export function Checkbox({
  checked,
  defaultChecked = false,
  indeterminate = false,
  onCheckedChange,
  value,
  disabled,
  invalid,
  accessibilityLabel,
  accessibilityHint,
  style,
}: {
  checked?: boolean;
  defaultChecked?: boolean;
  indeterminate?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  value?: string;
  disabled?: boolean;
  invalid?: boolean;
  /** Not needed inside a `FieldItem` with a `FieldLabel`. */
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const group = React.use(Group);
  const one = group && value !== undefined ? value : null;
  const [own, set] = useKept(
    one === null ? checked : group?.value.includes(one),
    defaultChecked,
    (now) => {
      if (one !== null) group?.toggle(one);
      onCheckedChange?.(now);
    },
  );
  const field = useField({
    accessibilityLabel,
    accessibilityHint,
    invalid,
    disabled: disabled ?? (group?.disabled || undefined),
  });
  const on = own || indeterminate;
  const size = t.size.fsControl * 1.35;
  const Mark = indeterminate ? IconMinus : IconCheck;
  const change = () => {
    feel("tick");
    set(!own);
  };
  React.useEffect(() => {
    if (field.press) field.press.current = change;
  });
  return (
    <Press
      accessibilityRole="checkbox"
      aria-checked={indeterminate ? "mixed" : own}
      {...field.props}
      disabled={field.disabled}
      height={size}
      shifts={false}
      onPress={change}
      look={{ borderColor: on ? t.colors.primary : t.colors.foreground }}
      style={[
        {
          width: size,
          height: size,
          flexShrink: 0,
          alignItems: "center",
          justifyContent: "center",
          borderRadius: t.radius.check,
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
          { opacity: on ? 1 : 0, transform: [{ scale: on ? 1 : 0.5 }] },
        ]}
      >
        <Mark color={t.colors.primaryForeground} size={t.size.fsControl * 1.05} strokeWidth={3.2} />
      </Animated.View>
    </Press>
  );
}
/** Several that make one answer: a list of the values that are on. */
export function CheckboxGroup({
  value,
  defaultValue = [],
  onValueChange,
  disabled = false,
  style,
  ...props
}: ViewProps & {
  value?: readonly string[];
  defaultValue?: readonly string[];
  onValueChange?: (value: string[]) => void;
  disabled?: boolean;
}) {
  const [now, set] = useKept<readonly string[]>(value, defaultValue, (v) =>
    onValueChange?.([...v]),
  );
  const toggle = (one: string) =>
    set(now.includes(one) ? now.filter((v) => v !== one) : [...now, one]);
  return (
    <Group value={{ value: now, toggle, disabled }}>
      <View {...web({ role: "group" })} style={[{ gap: 10 }, style]} {...props} />
    </Group>
  );
}
