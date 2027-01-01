"use client";
import { IconDeviceDesktop, IconMoon, IconSun } from "@tabler/icons-react";
import * as React from "react";
import { useMedia } from "@/registry/paradise/hooks/use-media";
import { SegmentedControl } from "@/registry/paradise/ui/segmented-control";

export type Theme = "light" | "dark" | "system";

/**
 * What a choice comes to: `system` follows the computer, also while the page is open. Hand it to whatever paints the page,
 * such as `setLook({ mode }, { fade: false })` of the theme switch.
 */
export function useResolvedTheme(theme: Theme): "light" | "dark" {
  const dark = useMedia("(prefers-color-scheme: dark)");
  if (theme !== "system") return theme;
  return dark ? "dark" : "light";
}
/** Light, dark, or as the computer has it. It only says what was chosen; keeping and painting it is up to the app. */
export function ThemeSwitcher({
  value,
  defaultValue = "system",
  onValueChange,
  label = "Theme",
  labels = { light: "Light", dark: "Dark", system: "System" },
  iconOnly = false,
  size,
  className,
  disabled,
  name,
}: {
  value?: Theme;
  defaultValue?: Theme;
  onValueChange?: (theme: Theme) => void;
  label?: string;
  labels?: Record<Theme, string>;
  /** Only the pictures, as in a bar. */
  iconOnly?: boolean;
  size?: "sm" | "default";
  className?: string;
  disabled?: boolean;
  name?: string;
}) {
  const [own, setOwn] = React.useState(defaultValue);
  const icons = {
    light: <IconSun aria-hidden />,
    dark: <IconMoon aria-hidden />,
    system: <IconDeviceDesktop aria-hidden />,
  };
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
      className={className}
      disabled={disabled}
      name={name}
    />
  );
}
