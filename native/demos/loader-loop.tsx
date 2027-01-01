import { View } from "react-native";
import { LoaderLoop } from "@/registry/paradise/ui/loader-loop";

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
      <LoaderLoop size="sm" />
      <LoaderLoop size="lg" tone="theme" />
    </View>
  );
}
