import { View } from "react-native";
import { LoaderFitting } from "@/registry/paradise/ui/loader-fitting";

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
      <LoaderFitting size="sm" />
      <LoaderFitting size="lg" tone="theme" />
    </View>
  );
}
