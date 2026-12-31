import { View } from "react-native";
import { RockerSwitch } from "@/registry/paradise/ui/rocker-switch";

export default function Demo() {
  return (
    <View style={{ gap: 20 }}>
      <RockerSwitch label="Cutting line 2" hint="Feeds the saw and the beveller" defaultChecked />
      <RockerSwitch label="Night shift" hint="From 22.00 to 06.00" tone="red" />
    </View>
  );
}
