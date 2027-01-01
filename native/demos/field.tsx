import { View } from "react-native";
import { Field, FieldError, FieldHelp, FieldLabel } from "@/registry/paradise/ui/field";
import { Input } from "@/registry/paradise/ui/input";

export default function Demo() {
  return (
    <View style={{ gap: 24 }}>
      <Field>
        <FieldLabel>Order number</FieldLabel>
        <Input placeholder="SO-1042" autoCapitalize="characters" />
        <FieldHelp>It is on the delivery note</FieldHelp>
      </Field>
      <Field invalid>
        <FieldLabel>Weight</FieldLabel>
        <Input defaultValue="twelve" inputMode="decimal" />
        <FieldError>Write it in numbers</FieldError>
      </Field>
      <Field>
        <FieldLabel optional>Remark</FieldLabel>
        <Input readOnly value="Only the warehouse can write here" />
      </Field>
      <Field disabled>
        <FieldLabel>Shelf</FieldLabel>
        <Input placeholder="After the count" />
      </Field>
    </View>
  );
}
