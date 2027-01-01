import * as React from "react";
import { ScrollView } from "react-native";
import { DatePicker, type DateRange, DateRangePicker } from "@/registry/paradise/ui/date-picker";
import { Field, FieldLabel } from "@/registry/paradise/ui/field";

export default function Demo() {
  const [day, setDay] = React.useState<Date | undefined>(new Date(2027, 0, 14));
  const [range, setRange] = React.useState<DateRange | undefined>();
  return (
    <ScrollView contentContainerStyle={{ gap: 16 }}>
      <Field>
        <FieldLabel>Deliver on</FieldLabel>
        <DatePicker value={day} onValueChange={setDay} />
      </Field>
      <Field>
        <FieldLabel>Orders between</FieldLabel>
        <DateRangePicker value={range} onValueChange={setRange} />
      </Field>
    </ScrollView>
  );
}
