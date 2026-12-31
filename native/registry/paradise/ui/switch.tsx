import * as React from "react";
import type { StyleProp, ViewStyle } from "react-native";
import Animated from "react-native-reanimated";
import { useKept } from "@/registry/paradise/lib/children";
import { feel } from "@/registry/paradise/lib/feel";
import { Press } from "@/registry/paradise/lib/press";
import { moves, useTheme } from "@/registry/paradise/lib/theme";
import { useField } from "@/registry/paradise/ui/field";

/** On or off at once, without a save button. */
export function Switch({
  checked,
  defaultChecked = false,
  onCheckedChange,
  disabled,
  invalid,
  accessibilityLabel,
  accessibilityHint,
  style,
}: {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  invalid?: boolean;
  /** Not needed inside a `FieldItem` with a `FieldLabel`. */
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const [on, set] = useKept(checked, defaultChecked, onCheckedChange);
  const field = useField({ accessibilityLabel, accessibilityHint, invalid, disabled });
  const height = t.size.hSm * 0.75;
  const width = t.size.hSm * 1.32;
  const inside = height - t.line.control * 2 - 4;
  const change = () => {
    feel(on ? "off" : "on");
    set(!on);
  };
  React.useEffect(() => {
    if (field.press) field.press.current = change;
  });
  return (
    <Press
      accessibilityRole="switch"
      aria-checked={on}
      {...field.props}
      disabled={field.disabled}
      height={height}
      shifts={false}
      onPress={change}
      style={[
        {
          width,
          height,
          flexShrink: 0,
          padding: 2,
          alignItems: "flex-start",
          borderRadius: t.radius.bar,
          borderWidth: t.line.control,
          borderColor: field.invalid
            ? t.colors.destructive
            : on
              ? t.colors.primary
              : t.colors.input,
          backgroundColor: on ? t.colors.primary : t.colors.switchOff,
        },
        style,
      ]}
    >
      <Animated.View
        style={[
          moves(t, ["transform", "backgroundColor"], t.time.pop),
          {
            width: inside,
            height: inside,
            borderRadius: t.radius.bar,
            backgroundColor: on ? t.colors.primaryForeground : t.colors.card,
            boxShadow: "0px 1px 2px 0px rgba(0, 0, 0, 0.25)",
            transform: [{ translateX: on ? (width - height) * (t.rtl ? -1 : 1) : 0 }],
          },
        ]}
      />
    </Press>
  );
}
