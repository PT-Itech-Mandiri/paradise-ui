import { View } from "react-native";
import { ToggleSwitch3D } from "@/registry/paradise/ui/toggle-switch-3d";

export default function Demo() {
  return (
    <View style={{ gap: 16 }}>
      <ToggleSwitch3D label="Main line pump" defaultChecked tone="teal" />
      <ToggleSwitch3D label="Yard alarm" tone="red" />
    </View>
  );
}
