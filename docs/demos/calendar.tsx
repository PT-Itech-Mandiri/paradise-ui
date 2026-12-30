import * as React from "react";
import { Calendar } from "@/registry/paradise/ui/calendar";

export default function Demo() {
  const [day, setDay] = React.useState<Date | undefined>(new Date(2027, 0, 14));
  return (
    <Calendar
      mode="single"
      selected={day}
      onSelect={setDay}
      defaultMonth={new Date(2027, 0)}
      disabled={{ dayOfWeek: [0] }}
    />
  );
}
