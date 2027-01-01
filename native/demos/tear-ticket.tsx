import { View } from "react-native";
import { TearTicket } from "@/registry/paradise/ui/tear-ticket";
import { Text } from "@/registry/paradise/ui/text";

const LINES = [
  ["Hex bolt M12", "240"],
  ["Gasket DN 50", "16"],
  ["Flange DN 50", "8"],
] as const;
export default function Demo() {
  return (
    <TearTicket action="Send for picking" resetAfter={2600} onTear={() => {}}>
      <Text>Pick list PL-0318</Text>
      <View style={{ marginTop: 12, paddingBottom: 28, gap: 6 }}>
        {LINES.map(([name, count]) => (
          <View key={name} style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <Text>{name}</Text>
            <Text>{count}</Text>
          </View>
        ))}
      </View>
    </TearTicket>
  );
}
