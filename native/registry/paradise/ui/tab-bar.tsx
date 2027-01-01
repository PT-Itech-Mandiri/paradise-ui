import * as React from "react";
import { Text, View, type ViewProps } from "react-native";
import Animated from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { dressed } from "@/registry/paradise/lib/children";
import { Press } from "@/registry/paradise/lib/press";
import { letters, moves, useTheme } from "@/registry/paradise/lib/theme";
import { CountBadge } from "@/registry/paradise/ui/badge";

const Context = React.createContext<{ value: string; set: (value: string) => void } | null>(null);
/** The two to five places of an app, always in reach of the thumb. It keeps clear of the bar at the foot of the phone. */
export function TabBar({
  value,
  onValueChange,
  label,
  safe = true,
  style,
  children,
  ...props
}: ViewProps & {
  value: string;
  onValueChange: (value: string) => void;
  label: string;
  /** False when something else keeps clear of the foot already. */
  safe?: boolean;
}) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Context value={{ value, set: onValueChange }}>
      <View
        accessibilityRole="tablist"
        accessibilityLabel={label}
        style={[
          {
            flexDirection: "row",
            paddingTop: 6,
            paddingBottom: 6 + (safe ? insets.bottom : 0),
            paddingStart: 4 + insets.left,
            paddingEnd: 4 + insets.right,
            borderTopWidth: Math.max(1, t.line.row),
            borderColor: t.line.pop > 1 ? t.colors.edge : t.colors.border,
            backgroundColor: t.colors.card,
          },
          style,
        ]}
        {...props}
      >
        {children}
      </View>
    </Context>
  );
}
export function TabBarItem({
  value,
  icon,
  count = 0,
  countLabel = "new",
  children,
}: {
  value: string;
  icon: React.ReactNode;
  /** A number on the icon, such as unread messages. */
  count?: number;
  /** What the number counts, for a screen reader. */
  countLabel?: string;
  children: string;
}) {
  const t = useTheme();
  const c = React.use(Context);
  if (!c) throw new Error("This belongs inside a TabBar");
  const on = c.value === value;
  const color = on ? t.colors.link : t.colors.mutedForeground;
  return (
    <Press
      accessibilityRole="tab"
      aria-selected={on}
      accessibilityLabel={count ? `${children}, ${count} ${countLabel}` : children}
      shifts={false}
      haptic={on ? null : "tick"}
      onPress={() => c.set(value)}
      style={{ flex: 1, minWidth: 0, minHeight: 48, alignItems: "center", gap: 2 }}
    >
      <View style={{ width: 56, height: 28, alignItems: "center", justifyContent: "center" }}>
        <Animated.View
          style={[
            moves(t, ["opacity", "transform"], t.time.pop),
            {
              position: "absolute",
              inset: 0,
              borderRadius: Math.min(t.radius.bar, 14),
              backgroundColor: t.colors.accent,
              opacity: on ? 1 : 0,
              transform: [{ scaleX: on || t.still ? 1 : 0.6 }],
            },
          ]}
        />
        {/* In a browser the mark would lie on top of an icon that is not in a View. */}
        <View>{dressed(icon, { color, size: 22, text: letters(t) })}</View>
        {count > 0 && (
          <CountBadge
            count={count}
            label={countLabel}
            style={{ position: "absolute", top: -3, start: 32 }}
          />
        )}
      </View>
      <Text
        numberOfLines={1}
        // A bar cannot grow for ever. The page above it can.
        maxFontSizeMultiplier={1.4}
        style={[letters(t, { role: "micro", weight: on ? "700" : "600" }), { color }]}
      >
        {children}
      </Text>
    </Press>
  );
}
