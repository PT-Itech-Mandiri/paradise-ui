import { View } from "react-native";
import { PressCheckbox } from "@/registry/paradise/ui/press-checkbox";

export default function Demo() {
  return (
    <View style={{ gap: 4 }}>
      <PressCheckbox label="Water the plants" defaultChecked />
      <PressCheckbox label="Lock the shed" />
    </View>
  );
}
