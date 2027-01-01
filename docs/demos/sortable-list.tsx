import * as React from "react";
import { Badge } from "@/registry/paradise/ui/badge";
import { SortableList } from "@/registry/paradise/ui/sortable-list";

const STEPS = [
  { id: "cut", name: "Cut the pipe", who: "Saw" },
  { id: "bevel", name: "Bevel both ends", who: "Lathe" },
  { id: "weld", name: "Weld the flanges", who: "Weld" },
  { id: "test", name: "Pressure test", who: "Test" },
  { id: "paint", name: "Paint and mark", who: "Paint" },
  { id: "pack", name: "Pack on a pallet", who: "Yard" },
];
export default function Demo() {
  const [steps, setSteps] = React.useState(STEPS);
  return (
    <SortableList
      label="Steps of the job"
      className="max-w-md"
      items={steps}
      itemId={(s) => s.id}
      itemName={(s) => s.name}
      onItemsChange={setSteps}
    >
      {(s) => (
        <span className="flex items-center justify-between gap-2">
          <span className="min-w-0 truncate">{s.name}</span>
          <Badge>{s.who}</Badge>
        </span>
      )}
    </SortableList>
  );
}
