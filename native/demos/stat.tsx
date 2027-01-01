import { ScrollView } from "react-native";
import { Sparkline } from "@/registry/paradise/ui/chart";
import { Stat } from "@/registry/paradise/ui/stat";

export default function Demo() {
  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
      <Stat label="Sold in December" value="1,084" unit="t" change={8} note="on November">
        <Sparkline
          label="Rising since September"
          values={[771, 831, 789, 899, 938, 1084]}
          style={{ marginTop: 8 }}
        />
      </Stat>
      <Stat label="Late orders" value="6" change={20} good={false} note="on last week" />
    </ScrollView>
  );
}
