import * as React from "react";
import { DatePicker, type DateRange, DateRangePicker } from "@/registry/paradise/ui/date-picker";
import { Field, FieldLabel } from "@/registry/paradise/ui/field";

export default function Demo() {
  const [day, setDay] = React.useState<Date | undefined>(new Date(2027, 0, 14));
  const [range, setRange] = React.useState<DateRange | undefined>();
  return (
    <div className="flex flex-wrap gap-4">
      <Field className="w-48">
        <FieldLabel>Deliver on</FieldLabel>
        <DatePicker value={day} onValueChange={setDay} aria-label="Deliver on" />
      </Field>
      <Field className="w-72">
        <FieldLabel>Orders between</FieldLabel>
        <DateRangePicker value={range} onValueChange={setRange} aria-label="Orders between" />
      </Field>
    </div>
  );
}
