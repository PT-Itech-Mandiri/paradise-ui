import type * as React from "react";
import { type StyleProp, Text, View, type ViewStyle } from "react-native";
import { dressed } from "@/registry/paradise/lib/children";
import { letters, useTheme } from "@/registry/paradise/lib/theme";

/** Nothing here yet: who, why, and the one thing to do about it. */
export function Empty({
  picture,
  title,
  children,
  action,
  style,
}: {
  /** An icon is drawn large and quiet. A picture of your own keeps its size. */
  picture?: React.ReactNode;
  title: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  return (
    <View
      style={[{ alignItems: "center", gap: 4, paddingHorizontal: 24, paddingVertical: 40 }, style]}
    >
      {picture && (
        <View style={{ marginBottom: 12 }}>
          {dressed(picture, { color: t.colors.mutedForeground, size: 40, text: letters(t) })}
        </View>
      )}
      <Text
        accessibilityRole="header"
        style={[letters(t, { role: "title", size: 16, lead: 1.5 }), { textAlign: "center" }]}
      >
        {title}
      </Text>
      {children && (
        <Text
          style={[
            letters(t, { size: t.size.fsControl, ink: "mutedForeground", lead: 1.625 }),
            { textAlign: "center", maxWidth: 340 },
          ]}
        >
          {children}
        </Text>
      )}
      {action && (
        <View
          style={{
            marginTop: 16,
            flexDirection: "row",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: 8,
          }}
        >
          {action}
        </View>
      )}
    </View>
  );
}
