import { View } from "react-native";
import { LoaderWheel } from "@/registry/paradise/ui/loader-wheel";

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
      <LoaderWheel size="sm" />
      <LoaderWheel size="lg" tone="theme" />
    </View>
  );
}
