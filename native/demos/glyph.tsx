import { View } from "react-native";
import * as glyphs from "@/registry/paradise/lib/glyphs";
import { Glyph } from "@/registry/paradise/ui/glyph";
import { Text } from "@/registry/paradise/ui/text";

export default function Demo() {
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 16 }}>
      {Object.entries(glyphs).map(([id, icon]) => (
        <View key={id} style={{ width: 88, alignItems: "center", gap: 6 }}>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <Glyph icon={icon} />
            <Glyph icon={icon} filled />
          </View>
          <Text role="caption" ink="mutedForeground">
            {id}
          </Text>
        </View>
      ))}
    </View>
  );
}
