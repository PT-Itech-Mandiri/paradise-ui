import * as React from "react";
import { Text, View } from "react-native";
import { letters, useTheme } from "@/registry/paradise/lib/theme";
import { type Theme, ThemeSwitcher, useResolvedTheme } from "@/registry/paradise/ui/theme-switcher";

export default function Demo() {
  const t = useTheme();
  const [theme, setTheme] = React.useState<Theme>("system");
  const mode = useResolvedTheme(theme);
  return (
    <View style={{ alignItems: "flex-start", gap: 12 }}>
      <ThemeSwitcher value={theme} onValueChange={setTheme} />
      <ThemeSwitcher
        iconOnly
        size="sm"
        label="Theme, small"
        value={theme}
        onValueChange={setTheme}
      />
      <Text style={letters(t, { role: "body", ink: "mutedForeground" })}>
        The page would be {mode}.
      </Text>
    </View>
  );
}
