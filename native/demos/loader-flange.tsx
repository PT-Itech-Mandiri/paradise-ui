import { View } from "react-native";
import { useTheme } from "@/registry/paradise/lib/theme";
import { LoaderFlange } from "@/registry/paradise/ui/loader-flange";

export default function Demo() {
  const t = useTheme();
  return (
    <View
      style={{
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "center",
        gap: 32,
      }}
    >
      <LoaderFlange size="sm" />
      <LoaderFlange color={t.colors.link} />
      <LoaderFlange size="lg" tone="theme" label="Opening the catalogue" />
    </View>
  );
}
