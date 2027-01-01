import { View } from "react-native";
import { LoaderRing } from "@/registry/paradise/ui/loader-ring";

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
      <LoaderRing size="sm" />
      <LoaderRing size="lg" tone="theme" />
      <LoaderRing size="lg" tone="theme" value={65} label="Counting the yard" />
    </View>
  );
}
