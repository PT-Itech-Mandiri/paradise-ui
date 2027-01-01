import { View } from "react-native";
import { Input } from "@/registry/paradise/ui/input";

export default function Demo() {
  return (
    <View style={{ gap: 12 }}>
      <Input accessibilityLabel="Name" placeholder="Name of the customer" />
      <Input accessibilityLabel="Wrong" invalid defaultValue="name@" />
      <Input accessibilityLabel="Only to read" readOnly value="Only to read" />
      <Input accessibilityLabel="Off" disabled placeholder="Not now" />
    </View>
  );
}
