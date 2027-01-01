import { IconHome, IconInbox, IconList, IconSettings } from "@tabler/icons-react";
import * as React from "react";
import { BottomBar, BottomBarItem } from "@/registry/paradise/ui/bottom-bar";

const PLACES = [
  { id: "home", name: "Home", icon: <IconHome /> },
  { id: "tasks", name: "Tasks", icon: <IconList /> },
  { id: "inbox", name: "Inbox", icon: <IconInbox />, waiting: 3 },
  { id: "settings", name: "Settings", icon: <IconSettings /> },
];
export default function Demo() {
  const [at, setAt] = React.useState("home");
  return (
    <div className="w-full max-w-sm overflow-hidden rounded-(--r-box) border border-border bg-background">
      <p className="m-0 p-4 text-muted-foreground">On a page it stays at the foot of the phone.</p>
      <BottomBar fixed={false} label="Demo places">
        {PLACES.map((p) => (
          <BottomBarItem
            key={p.id}
            href={`#${p.id}`}
            icon={p.icon}
            badge={p.waiting}
            active={at === p.id}
            onClick={(e) => {
              e.preventDefault();
              setAt(p.id);
            }}
          >
            {p.name}
          </BottomBarItem>
        ))}
      </BottomBar>
    </div>
  );
}
