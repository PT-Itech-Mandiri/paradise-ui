import { Text, View } from "react-native";
import { IconBox } from "@/registry/paradise/lib/icons";
import { letters, useTheme } from "@/registry/paradise/lib/theme";
import {
  PreviewCard,
  PreviewCardContent,
  PreviewCardTrigger,
} from "@/registry/paradise/ui/preview-card";

export default function Demo() {
  const t = useTheme();
  return (
    <PreviewCard>
      <Text style={letters(t, { role: "body" })}>
        The order has 24 pieces of{" "}
        <PreviewCardTrigger href="https://example.com/items/1042">
          weld neck flange
        </PreviewCardTrigger>{" "}
        in it.
      </Text>
      <PreviewCardContent>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <IconBox color={t.colors.link} size={44} />
          <View style={{ flex: 1 }}>
            <Text style={letters(t, { size: t.size.fsControl, weight: "600" })}>
              Weld neck flange 4 in
            </Text>
            <Text style={letters(t, { size: t.size.fsControl, ink: "mutedForeground" })}>
              312 in stock
            </Text>
          </View>
        </View>
      </PreviewCardContent>
    </PreviewCard>
  );
}
