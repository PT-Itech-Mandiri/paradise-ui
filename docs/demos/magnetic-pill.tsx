import * as React from "react";
import { MagneticPill } from "@/registry/paradise/ui/magnetic-pill";

const TAGS = ["Seamless", "SCH 80", "API 5L", "Bevelled"];

export default function Demo() {
  const [chosen, setChosen] = React.useState<Set<string>>(() => new Set(["Seamless", "SCH 80"]));
  const toggle = (tag: string) =>
    setChosen((prev) => {
      const next = new Set(prev);
      if (next.has(tag)) next.delete(tag);
      else next.add(tag);
      return next;
    });
  return (
    <div className="flex flex-wrap gap-2.5">
      {TAGS.map((tag) => (
        <MagneticPill key={tag} selected={chosen.has(tag)} tone="navy" onClick={() => toggle(tag)}>
          {tag}
        </MagneticPill>
      ))}
    </div>
  );
}
