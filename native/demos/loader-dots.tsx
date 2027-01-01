import { View } from "react-native";
import { LoaderDots } from "@/registry/paradise/ui/loader-dots";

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
      <LoaderDots size="sm" />
      <LoaderDots size="lg" tone="theme" />
    </View>
  );
}
