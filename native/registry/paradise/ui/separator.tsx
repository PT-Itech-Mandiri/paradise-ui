import { Text, View, type ViewProps } from "react-native";
import { letters, useTheme, web } from "@/registry/paradise/lib/theme";

/** A line, with a word in it if you like. */
export function Separator({
  orientation = "horizontal",
  label,
  style,
  ...props
}: ViewProps & { orientation?: "horizontal" | "vertical"; label?: string }) {
  const t = useTheme();
  const across = orientation === "horizontal";
  const line = (
    <View
      role="separator"
      {...web({ "aria-orientation": orientation })}
      style={[
        { flexShrink: 0, backgroundColor: t.colors.border },
        across ? { height: 1, width: "100%" } : { width: 1, alignSelf: "stretch" },
        label ? { flex: 1, width: "auto" } : style,
      ]}
      {...(!label && props)}
    />
  );
  if (!label) return line;
  return (
    <View style={[{ flexDirection: "row", alignItems: "center", gap: 12 }, style]} {...props}>
      {line}
      <Text style={letters(t, { size: t.size.fsSmall, ink: "mutedForeground" })}>{label}</Text>
      <View style={{ flex: 1, height: 1, backgroundColor: t.colors.border }} />
    </View>
  );
}
