import {
  IconBooks,
  IconCalendar,
  IconCamera,
  IconHome,
  IconMap2,
  IconMusic,
  IconNotes,
} from "@tabler/icons-react";
import * as React from "react";
import { Dock } from "@/registry/paradise/ui/dock";

const PLACES = [
  ["Home", IconHome],
  ["Notes", IconNotes],
  ["Plans", IconCalendar],
  ["Books", IconBooks],
  ["Map", IconMap2],
  ["Music", IconMusic],
  ["Camera", IconCamera],
] as const;
export default function Demo() {
  const [at, setAt] = React.useState("Home");
  return (
    <div className="flex w-full flex-col items-center gap-16 pt-20">
      <Dock
        label="Places"
        items={PLACES.map(([label, Icon]) => ({
          id: label,
          label,
          icon: <Icon aria-hidden />,
          current: at === label,
          onClick: () => setAt(label),
        }))}
      />
      <p className="text-muted-foreground">You are at {at}</p>
    </div>
  );
}
