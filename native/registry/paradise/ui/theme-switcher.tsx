import * as React from "react";
import { type StyleProp, useColorScheme, type ViewStyle } from "react-native";
import { IconDeviceDesktop, IconMoon, IconSun } from "@/registry/paradise/lib/icons";
import { SegmentedControl } from "@/registry/paradise/ui/segmented-control";

export type Theme = "light" | "dark" | "system";

/**
 * What a choice comes to: `system` follows the phone or the computer, also while the app is open. Hand it to whatever paints the
 * app, such as `setLook({ mode })`.
 */
export function useResolvedTheme(theme: Theme): "light" | "dark" {
  const system = useColorScheme();
  if (theme !== "system") return theme;
  return system === "dark" ? "dark" : "light";
}
/** Light, dark, or as the phone has it. It only says what was chosen; keeping and painting it is up to the app. */
export function ThemeSwitcher({
  value,
  defaultValue = "system",
  onValueChange,
  label = "Theme",
  labels = { light: "Light", dark: "Dark", system: "System" },
  iconOnly = false,
  size,
  style,
  disabled,
}: {
  value?: Theme;
  defaultValue?: Theme;
  onValueChange?: (theme: Theme) => void;
  label?: string;
  labels?: Record<Theme, string>;
  /** Only the pictures, as in a bar. */
  iconOnly?: boolean;
  size?: "sm" | "default";
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
}) {
  const [own, setOwn] = React.useState(defaultValue);
  const icons = { light: <IconSun />, dark: <IconMoon />, system: <IconDeviceDesktop /> };
  return (
    <SegmentedControl<Theme>
      label={label}
      value={value ?? own}
      onValueChange={(next) => {
        setOwn(next);
        onValueChange?.(next);
      }}
      options={(["light", "dark", "system"] as const).map((v) => ({
        value: v,
        label: labels[v],
        icon: icons[v],
        iconOnly,
      }))}
      size={size}
      style={style}
      disabled={disabled}
    />
  );
}
