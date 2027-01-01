import { View } from "react-native";
import { LoaderKawung } from "@/registry/paradise/ui/loader-kawung";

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
      <LoaderKawung size="sm" />
      <LoaderKawung size="lg" tone="theme" />
    </View>
  );
}
