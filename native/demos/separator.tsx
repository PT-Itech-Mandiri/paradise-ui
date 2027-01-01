import { View } from "react-native";
import { Separator } from "@/registry/paradise/ui/separator";
import { Text } from "@/registry/paradise/ui/text";

export default function Demo() {
  return (
    <View style={{ width: "100%", maxWidth: 384, gap: 20 }}>
      <Separator />
      <Separator label="or" />
      <View style={{ height: 24, flexDirection: "row", alignItems: "center", gap: 12 }}>
        <Text>Pipe</Text>
        <Separator orientation="vertical" />
        <Text>Fittings</Text>
        <Separator orientation="vertical" />
        <Text>Valves</Text>
      </View>
    </View>
  );
}
