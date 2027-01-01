import * as React from "react";
import { ScrollView } from "react-native";
import { Calendar } from "@/registry/paradise/ui/calendar";

export default function Demo() {
  const [day, setDay] = React.useState<Date | undefined>(new Date(2027, 0, 14));
  return (
    <ScrollView horizontal contentContainerStyle={{ flexGrow: 1, justifyContent: "center" }}>
      <Calendar
        mode="single"
        selected={day}
        onSelect={setDay}
        defaultMonth={new Date(2027, 0)}
        disabled={{ dayOfWeek: [0] }}
      />
    </ScrollView>
  );
}
