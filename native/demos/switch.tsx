import { View } from "react-native";
import { FieldItem, FieldLabel } from "@/registry/paradise/ui/field";
import { Switch } from "@/registry/paradise/ui/switch";

export default function Demo() {
  return (
    <View style={{ gap: 12 }}>
      <FieldItem>
        <Switch defaultChecked />
        <FieldLabel>Tell me when an order is late</FieldLabel>
      </FieldItem>
      <FieldItem>
        <Switch />
        <FieldLabel>Send the numbers of the week</FieldLabel>
      </FieldItem>
      <FieldItem disabled>
        <Switch />
        <FieldLabel>Only an owner can change this</FieldLabel>
      </FieldItem>
    </View>
  );
}
