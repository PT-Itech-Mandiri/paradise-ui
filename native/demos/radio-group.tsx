import { View } from "react-native";
import { IconShip, IconTruck } from "@/registry/paradise/lib/icons";
import { FieldItem, FieldLabel } from "@/registry/paradise/ui/field";
import { RadioCard, RadioGroup, RadioItem } from "@/registry/paradise/ui/radio-group";

export default function Demo() {
  return (
    <View style={{ gap: 24 }}>
      <RadioGroup defaultValue="week" accessibilityLabel="How often" style={{ gap: 2 }}>
        {["day", "week", "month"].map((v) => (
          <FieldItem key={v}>
            <RadioItem value={v} />
            <FieldLabel>{`Every ${v}`}</FieldLabel>
          </FieldItem>
        ))}
      </RadioGroup>
      <RadioGroup defaultValue="truck" accessibilityLabel="Transport" style={{ gap: 8 }}>
        <RadioCard value="truck" title="By truck" icon={<IconTruck />}>
          Two days, to your gate
        </RadioCard>
        <RadioCard value="ship" title="By sea" icon={<IconShip />}>
          Three weeks, to the port
        </RadioCard>
      </RadioGroup>
    </View>
  );
}
