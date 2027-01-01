import * as React from "react";
import { type StyleProp, Text, View, type ViewStyle } from "react-native";
import { dressed } from "@/registry/paradise/lib/children";
import { letters, useTheme, web } from "@/registry/paradise/lib/theme";
import { Avatar } from "@/registry/paradise/ui/avatar";

/** A remark under a piece of work. Replies go inside it. */
export function Comment({
  name,
  role,
  time,
  children,
  actions,
  replies,
  style,
}: {
  name: string;
  role?: string;
  time: string;
  children?: React.ReactNode;
  actions?: React.ReactNode;
  replies?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const words = letters(t, { size: t.size.fsControl, lead: 1.625 });
  return (
    <View
      accessibilityLabel={`Comment by ${name}`}
      {...web({ role: "article" })}
      style={[{ alignSelf: "stretch", flexDirection: "row", gap: 12 }, style]}
    >
      <Avatar name={name} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <View
          style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "baseline", columnGap: 8 }}
        >
          <Text style={[words, { fontWeight: "600" }]}>{name}</Text>
          <Text style={letters(t, { size: t.size.fsSmall, ink: "mutedForeground" })}>
            {role ? `${role} · ${time}` : time}
          </Text>
        </View>
        <View style={{ marginTop: 2 }}>
          {dressed(children, { color: t.colors.foreground, size: 18, text: words })}
        </View>
        {actions && (
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              gap: 4,
              marginTop: 4,
              marginStart: -8,
            }}
          >
            {actions}
          </View>
        )}
        {replies && (
          <View
            style={{
              marginTop: 12,
              gap: 16,
              paddingStart: 16,
              borderStartWidth: 2,
              borderColor: t.colors.border,
            }}
          >
            {replies}
          </View>
        )}
      </View>
    </View>
  );
}
