import { Text, View } from "react-native";
import { letters, useTheme } from "@/registry/paradise/lib/theme";
import { CopyButton } from "@/registry/paradise/ui/copy-button";

export default function Demo() {
  const t = useTheme();
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 12 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
        <Text numberOfLines={1} style={letters(t, { role: "body", font: "mono" })}>
          ORDER-1042
        </Text>
        <CopyButton size="icon-sm" label="Copy the order number" text="ORDER-1042" />
      </View>
      <CopyButton text="https://example.com/share/1042">Copy link</CopyButton>
    </View>
  );
}
