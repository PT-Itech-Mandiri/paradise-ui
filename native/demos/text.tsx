import { View } from "react-native";
import { Text } from "@/registry/paradise/ui/text";

export default function Demo() {
  return (
    <View style={{ gap: 6 }}>
      <Text role="display">42 orders</Text>
      <Text role="title">Leaving today</Text>
      <Text role="subheading">Gate 2, from eight</Text>
      <Text>The crane is booked until noon. After that the trucks load by hand.</Text>
      <Text role="caption" ink="mutedForeground">
        Counted at 07.40
      </Text>
      <Text role="code">PO-7731-A</Text>
    </View>
  );
}
