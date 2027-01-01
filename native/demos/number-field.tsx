import { View } from "react-native";
import { Field, FieldLabel } from "@/registry/paradise/ui/field";
import { NumberField } from "@/registry/paradise/ui/number-field";

export default function Demo() {
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 16 }}>
      <Field style={{ width: 160 }}>
        <FieldLabel>Pieces</FieldLabel>
        <NumberField defaultValue={12} min={1} max={99} />
      </Field>
      <Field style={{ width: 176 }}>
        <FieldLabel>Length</FieldLabel>
        <NumberField defaultValue={6} step={0.5} unit="m" min={0} />
      </Field>
    </View>
  );
}
