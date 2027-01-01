import { View } from "react-native";
import { useTheme } from "@/registry/paradise/lib/theme";
import { Spinner } from "@/registry/paradise/ui/spinner";

export default function Demo() {
  const t = useTheme();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 20 }}>
      <Spinner />
      <Spinner size={24} color={t.colors.link} />
      <Spinner size={36} color={t.colors.mutedForeground} />
    </View>
  );
}
