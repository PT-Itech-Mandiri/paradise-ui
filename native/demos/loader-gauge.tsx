import { View } from "react-native";
import { LoaderGauge } from "@/registry/paradise/ui/loader-gauge";

export default function Demo() {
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
      <LoaderGauge size="sm" />
      <LoaderGauge size="lg" tone="theme" />
      <LoaderGauge size="lg" tone="theme" value={65} label="Reading the tank" />
    </View>
  );
}
