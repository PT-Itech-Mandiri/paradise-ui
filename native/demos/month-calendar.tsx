import * as React from "react";
import { ScrollView, Text } from "react-native";
import { addDays } from "@/registry/paradise/lib/dates";
import { letters, useTheme } from "@/registry/paradise/lib/theme";
import { type CalendarEvent, MonthCalendar } from "@/registry/paradise/ui/month-calendar";

const now = new Date();
const EVENTS: CalendarEvent[] = [
  { id: "1", title: "Planning", date: now },
  { id: "2", title: "Review", date: now, tone: "info" },
  { id: "3", title: "Release", date: now, tone: "success" },
  { id: "4", title: "Backup check", date: now, tone: "warning" },
  { id: "5", title: "Workshop", date: addDays(now, 3), end: addDays(now, 5), tone: "info" },
  { id: "6", title: "Deadline", date: addDays(now, 9), tone: "destructive" },
];
export default function Demo() {
  const t = useTheme();
  const [said, setSaid] = React.useState("");
  return (
    <ScrollView contentContainerStyle={{ gap: 8 }}>
      <MonthCalendar
        events={EVENTS}
        onDaySelect={(day) => setSaid(day.toDateString())}
        onEventSelect={(e) => setSaid(e.title)}
      />
      <Text style={letters(t, { ink: "mutedForeground" })}>{said}</Text>
    </ScrollView>
  );
}
