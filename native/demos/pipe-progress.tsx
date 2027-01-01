import { View } from "react-native";
import { PipeProgress } from "@/registry/paradise/ui/pipe-progress";

export default function Demo() {
  return (
    <View style={{ width: "100%", maxWidth: 448, gap: 20 }}>
      <PipeProgress label="Hydrotest fill" value={72} tone="teal" />
      <PipeProgress label="Line 2 transfer" value={null} tone="yellow" />
    </View>
  );
}
