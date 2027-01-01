import { View } from "react-native";
import { LoaderNut } from "@/registry/paradise/ui/loader-nut";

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
      <LoaderNut size="sm" />
      <LoaderNut size="lg" tone="theme" />
    </View>
  );
}
