import type * as React from "react";
import { type StyleProp, Text, View, type ViewStyle } from "react-native";
import { dressed } from "@/registry/paradise/lib/children";
import { type Colour, letters, useTheme } from "@/registry/paradise/lib/theme";

export type BadgeVariant =
  | "default"
  | "neutral"
  | "outline"
  | "success"
  | "warning"
  | "info"
  | "destructive";
const PAINT: Record<BadgeVariant, readonly [back: Colour | null, ink: Colour]> = {
  default: ["primary", "primaryForeground"],
  neutral: ["muted", "foreground"],
  outline: [null, "foreground"],
  success: ["successSoft", "success"],
  warning: ["warningSoft", "warning"],
  info: ["infoSoft", "info"],
  destructive: ["destructiveSoft", "destructive"],
};
/** A short state. `dot` puts the colour in a point, so the word is not alone in telling. */
export function Badge({
  variant = "neutral",
  dot = false,
  children,
  style,
}: {
  variant?: BadgeVariant;
  dot?: boolean;
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const [back, ink] = PAINT[variant];
  const size = t.size.fsSmall;
  return (
    <View
      accessible
      style={[
        {
          flexDirection: "row",
          alignItems: "center",
          alignSelf: "flex-start",
          gap: 4,
          minHeight: size * 1.75,
          paddingHorizontal: size * 0.65,
          borderRadius: t.radius.tag,
          borderWidth: 1,
          borderColor: variant === "outline" ? t.colors.edge : t.ink.fillLine,
          backgroundColor: back ? t.colors[back] : "transparent",
        },
        style,
      ]}
    >
      {dot && (
        <View
          style={{
            width: size / 2,
            height: size / 2,
            borderRadius: size,
            backgroundColor: t.colors[ink],
          }}
        />
      )}
      {dressed(children, {
        color: t.colors[ink],
        size: size * 1.15,
        text: letters(t, { size, weight: "600", lead: 1.25 }),
      })}
    </View>
  );
}
/** A number on something else: unread, waiting. Above 99 it says 99+. */
export function CountBadge({
  count,
  label,
  style,
}: {
  count: number;
  label: string;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  return (
    <View
      accessible
      accessibilityLabel={`${count} ${label}`}
      style={[
        {
          minWidth: 18,
          minHeight: 18,
          paddingHorizontal: 4,
          borderRadius: 999,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: t.colors.primary,
        },
        style,
      ]}
    >
      <Text
        style={[
          letters(t, { size: 11, weight: "700", ink: "primaryForeground", lead: 1.2 }),
          { fontVariant: ["tabular-nums"] },
        ]}
      >
        {count > 99 ? "99+" : count}
      </Text>
    </View>
  );
}
