import { ScrollView } from "react-native";
import { dayAfter, Heatmap } from "@/registry/paradise/ui/heatmap";

const END = "2026-11-18";
/** The same small number for the same day, each time. */
const askew = (key: string) =>
  [...key].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 997, 7) / 997 - 0.5;
/** A made up year of reading: busy in spring, two weeks away in August, little on Sundays. */
const DAYS = Object.fromEntries(
  Array.from({ length: 371 }, (_, i) => {
    const day = dayAfter(END, -i);
    const [month, date] = [Number(day.slice(5, 7)), Number(day.slice(8))];
    const away = month === 8 && date > 3 && date < 18;
    const sunday = new Date(`${day}T00:00:00Z`).getUTCDay() === 0;
    const mood = 5 + 4 * Math.sin((month / 12) * Math.PI * 2) + askew(day) * 7 - (sunday ? 5 : 0);
    return [day, away ? 0 : Math.max(i < 9 ? 2 : 0, Math.round(mood))];
  }),
);
export default function Demo() {
  return (
    <ScrollView>
      <Heatmap label="Pages read on each day" days={DAYS} end={END} unit={["page", "pages"]} />
    </ScrollView>
  );
}
