import { Text, View } from "react-native";
import { letters, useTheme } from "@/registry/paradise/lib/theme";
import { Kbd, KbdGroup } from "@/registry/paradise/ui/kbd";

export default function Demo() {
  const t = useTheme();
  const words = letters(t, { role: "body" });
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
      <Text style={words}>Search with</Text>
      <KbdGroup>
        <Kbd>Ctrl</Kbd>
        <Kbd>K</Kbd>
      </KbdGroup>
      <Text style={words}>and leave with</Text>
      <Kbd>Esc</Kbd>
    </View>
  );
}
