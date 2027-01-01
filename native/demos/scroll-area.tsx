import { View } from "react-native";
import { useTheme } from "@/registry/paradise/lib/theme";
import { ScrollArea } from "@/registry/paradise/ui/scroll-area";
import { Text } from "@/registry/paradise/ui/text";

const SIZES = Array.from({ length: 24 }, (_, i) => `${i + 1} in`);
export default function Demo() {
  const t = useTheme();
  return (
    <ScrollArea
      label="Sizes"
      style={{
        height: 208,
        width: "100%",
        maxWidth: 320,
        borderWidth: 1,
        borderColor: t.colors.edge,
        borderRadius: t.radius.field,
        backgroundColor: t.colors.card,
      }}
    >
      {SIZES.map((s, i) => (
        <View
          key={s}
          style={{
            paddingHorizontal: 16,
            paddingVertical: 10,
            borderBottomWidth: i < SIZES.length - 1 ? 1 : 0,
            borderColor: t.colors.border,
          }}
        >
          <Text>{s}</Text>
        </View>
      ))}
    </ScrollArea>
  );
}
