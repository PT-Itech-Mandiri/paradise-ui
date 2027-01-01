import * as React from "react";
import { type StyleProp, View, type ViewProps, type ViewStyle } from "react-native";
import { dressed } from "@/registry/paradise/lib/children";
import { Press } from "@/registry/paradise/lib/press";
import { useRove } from "@/registry/paradise/lib/rove";
import { letters, useTheme, web } from "@/registry/paradise/lib/theme";

/** Tools in a row. In a browser they count as one stop for Tab, and the arrows go between them. */
export function Toolbar({ style, ...props }: ViewProps) {
  const t = useTheme();
  const ref = React.useRef<React.ComponentRef<typeof View>>(null);
  useRove(ref, false, t.rtl);
  return (
    <View
      ref={ref}
      accessibilityRole="toolbar"
      style={[
        {
          alignSelf: "flex-start",
          maxWidth: "100%",
          flexDirection: "row",
          flexWrap: "wrap",
          alignItems: "center",
          gap: 2,
          padding: 4,
          borderRadius: t.radius.control + 3,
          borderWidth: t.line.control,
          borderColor: t.colors.edge,
          backgroundColor: t.colors.card,
        },
        style,
      ]}
      {...props}
    />
  );
}
export function ToolbarButton({
  children,
  style,
  disabled,
  pressed,
  ...props
}: Omit<React.ComponentProps<typeof Press>, "style" | "look" | "height" | "shifts"> & {
  /** For a tool that stays on. */
  pressed?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const open = props["aria-expanded"] === true;
  const height = t.size.hSm;
  return (
    <Press
      accessibilityRole="button"
      accessibilityState={{ selected: pressed, disabled: !!disabled }}
      {...web({ dataSet: { rove: "" }, "aria-pressed": pressed })}
      disabled={disabled}
      height={height}
      haptic="press"
      look={{ backgroundColor: t.colors.accent }}
      style={[
        {
          minHeight: height,
          minWidth: height,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          paddingHorizontal: 8,
          borderRadius: t.radius.control,
          backgroundColor: pressed || open ? t.colors.accent : "transparent",
        },
        style,
      ]}
      {...props}
    >
      {dressed(children, {
        color: pressed ? t.colors.link : t.colors.mutedForeground,
        size: 18,
        text: letters(t, { size: t.size.fsControl, weight: "600", lead: 1.3 }),
      })}
    </Press>
  );
}
export function ToolbarSeparator({ style, ...props }: ViewProps) {
  const t = useTheme();
  return (
    <View
      style={[
        { width: 1, height: 20, marginHorizontal: 4, backgroundColor: t.colors.border },
        style,
      ]}
      {...props}
    />
  );
}
export function ToolbarGroup({ style, ...props }: ViewProps) {
  return (
    <View
      {...web({ role: "group" })}
      style={[{ flexDirection: "row", alignItems: "center", gap: 2 }, style]}
      {...props}
    />
  );
}
