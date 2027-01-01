import { Text, View, type ViewProps } from "react-native";
import { letters, useTheme } from "@/registry/paradise/lib/theme";

/** One key. */
export function Kbd({ children, style, ...props }: ViewProps) {
  const t = useTheme();
  return (
    <View
      style={[
        {
          minWidth: 20,
          minHeight: 20,
          flexShrink: 0,
          alignItems: "center",
          justifyContent: "center",
          paddingHorizontal: 5,
          borderRadius: Math.min(t.radius.item, 5),
          borderWidth: 1,
          borderBottomWidth: 2,
          borderColor: t.colors.edge,
          backgroundColor: t.colors.card,
        },
        style,
      ]}
      {...props}
    >
      <Text
        maxFontSizeMultiplier={1.4}
        style={letters(t, { size: 11, weight: "600", ink: "mutedForeground", lead: 1.3 })}
      >
        {children}
      </Text>
    </View>
  );
}
/** Keys pressed together. */
export function KbdGroup({ style, ...props }: ViewProps) {
  return (
    <View style={[{ flexDirection: "row", alignItems: "center", gap: 4 }, style]} {...props} />
  );
}
