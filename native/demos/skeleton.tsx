import { View } from "react-native";
import { Skeleton } from "@/registry/paradise/ui/skeleton";

export default function Demo() {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
      <Skeleton style={{ width: 44, height: 44, borderRadius: 22 }} />
      <View style={{ flex: 1, gap: 8 }}>
        <Skeleton style={{ width: "66%" }} />
        <Skeleton style={{ height: 14 }} />
      </View>
    </View>
  );
}
