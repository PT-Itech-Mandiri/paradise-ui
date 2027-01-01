import { View } from "react-native";
import { Field, FieldLabel } from "@/registry/paradise/ui/field";
import {
  Select,
  SelectContent,
  SelectField,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
} from "@/registry/paradise/ui/select";

const STEEL = { a106: "ASTM A106", a53: "ASTM A53", tp304: "304L", tp316: "316L" };
export default function Demo() {
  return (
    <View style={{ gap: 16 }}>
      <Field>
        <FieldLabel>Size</FieldLabel>
        <SelectField
          defaultValue="4"
          options={[
            { value: "2", label: "2 in", note: "240" },
            { value: "4", label: "4 in", note: "312" },
            { value: "6", label: "6 in", note: "94" },
            { value: "10", label: "10 in", note: "None", disabled: true },
          ]}
        />
      </Field>
      <Field>
        <FieldLabel>Steel</FieldLabel>
        <Select items={STEEL}>
          <SelectTrigger placeholder="Choose one" />
          <SelectContent>
            <SelectGroup>
              <SelectLabel>Carbon</SelectLabel>
              <SelectItem value="a106">ASTM A106</SelectItem>
              <SelectItem value="a53">ASTM A53</SelectItem>
            </SelectGroup>
            <SelectGroup>
              <SelectLabel>Stainless</SelectLabel>
              <SelectItem value="tp304">304L</SelectItem>
              <SelectItem value="tp316">316L</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </Field>
    </View>
  );
}
