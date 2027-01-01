import { View } from "react-native";
import { LoaderBar } from "@/registry/paradise/ui/loader-bar";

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
      <LoaderBar tone="theme" />
      <LoaderBar size="lg" tone="theme" value={65} label="Counting the yard" />
    </View>
  );
}
