import * as React from "react";
import type { LayoutRectangle, StyleProp, ViewStyle } from "react-native";
import { dressed, useKept } from "@/registry/paradise/lib/children";
import { Press } from "@/registry/paradise/lib/press";
import { letters, useTheme, web } from "@/registry/paradise/lib/theme";

/** What a `ToggleGroup` says to its toggles. */
export const ToggleGroupContext = React.createContext<{
  on: readonly string[];
  toggle: (value: string) => void;
  disabled: boolean;
  /** One mark slides behind the one that is on. */
  glides: boolean;
  place: (value: string, box: LayoutRectangle) => void;
} | null>(null);
/** On or off, such as bold in an editor. */
export function Toggle<Value extends string>({
  value,
  pressed,
  defaultPressed = false,
  onPressedChange,
  size = "default",
  disabled,
  accessibilityLabel,
  accessibilityHint,
  onPress,
  style,
  children,
}: {
  /** Its name in a group. */
  value?: Value;
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  size?: "sm" | "default";
  disabled?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
}) {
  const t = useTheme();
  const group = React.use(ToggleGroupContext);
  const [own, set] = useKept(pressed, defaultPressed, onPressedChange);
  const on = group && value !== undefined ? group.on.includes(value) : own;
  const off = disabled || group?.disabled;
  const height = size === "sm" ? t.size.hSm : t.size.hMd;
  const marked = on && !group?.glides;
  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ selected: on, disabled: !!off }}
      {...web({ "aria-pressed": on, ...(group && { dataSet: { rove: "" } }) })}
      disabled={off}
      height={height}
      haptic="tick"
      onLayout={(e) => value !== undefined && group?.place(value, e.nativeEvent.layout)}
      onPress={() => {
        onPress?.();
        if (group && value !== undefined) group.toggle(value);
        else set(!on);
      }}
      look={on ? undefined : { backgroundColor: t.colors.accent }}
      style={[
        {
          minHeight: height,
          minWidth: height,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          paddingHorizontal: size === "sm" ? 8 : 10,
          borderRadius: t.radius.control,
          borderWidth: t.line.control,
          borderColor: marked ? t.colors.link : "transparent",
          backgroundColor: marked ? t.colors.accent : "transparent",
          boxShadow: marked ? t.shadow.well : undefined,
        },
        style,
      ]}
    >
      {dressed(children, {
        color: on ? t.colors.link : t.colors.mutedForeground,
        size: 18,
        text: letters(t, { size: t.size.fsControl, weight: "600", lead: 1.3 }),
      })}
    </Press>
  );
}
