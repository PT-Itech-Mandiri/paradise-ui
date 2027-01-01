import * as React from "react";
import { Linking, type StyleProp, Text, View, type ViewStyle } from "react-native";
import { dressed } from "@/registry/paradise/lib/children";
import { Press } from "@/registry/paradise/lib/press";
import { letters, useTheme, web } from "@/registry/paradise/lib/theme";

export type DockItem = {
  id: string;
  label: string;
  icon: React.ReactNode;
  /** With an address it is a link. */
  href?: string;
  onPress?: () => void;
  /** Where one is now. */
  current?: boolean;
};

/** A bar of places, each an icon with its word under it. This is what the web's dock is on a phone. */
export function Dock({
  label,
  items,
  size = 46,
  style,
}: {
  label: string;
  items: readonly DockItem[];
  /** Of an icon at rest. */
  size?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  return (
    <View
      accessibilityLabel={label}
      {...web({ role: "navigation" })}
      style={[
        {
          flexDirection: "row",
          alignSelf: "center",
          maxWidth: "100%",
          paddingVertical: 6,
          paddingHorizontal: 8,
          borderRadius: Math.min(t.radius.box, 20),
          borderWidth: Math.max(1, t.line.pop),
          borderColor: t.colors.edge,
          backgroundColor: t.colors.popover,
          boxShadow: t.shadow.pop,
        },
        style,
      ]}
    >
      {items.map((item) => {
        const color = item.current ? t.colors.primary : t.colors.foreground;
        return (
          <Press
            key={item.id}
            accessibilityRole={item.href ? "link" : "button"}
            accessibilityLabel={item.label}
            aria-selected={item.current ?? false}
            {...web({ "aria-current": item.current ? "page" : undefined })}
            height={size}
            onPress={() => {
              item.onPress?.();
              if (item.href) void Linking.openURL(item.href);
            }}
            style={{
              flexShrink: 1,
              width: size + 8,
              minWidth: 0,
              minHeight: size,
              alignItems: "center",
              justifyContent: "center",
              gap: 2,
              borderRadius: Math.min(t.radius.control, 12),
            }}
          >
            <View style={{ height: 28, justifyContent: "center" }}>
              {dressed(item.icon, { color, size: 24, text: letters(t) })}
            </View>
            <Text
              numberOfLines={1}
              maxFontSizeMultiplier={1.3}
              style={[letters(t, { size: 11, weight: "600" }), { color, maxWidth: "100%" }]}
            >
              {item.label}
            </Text>
          </Press>
        );
      })}
    </View>
  );
}
