import { IconLayoutGrid, IconList } from "@tabler/icons-react";
import * as React from "react";
import { SegmentedControl } from "@/registry/paradise/ui/segmented-control";

export default function Demo() {
  const [unit, setUnit] = React.useState<"day" | "week" | "month">("week");
  const [view, setView] = React.useState<"list" | "grid">("list");
  return (
    <div className="flex flex-wrap items-center gap-4">
      <SegmentedControl
        label="Show by"
        value={unit}
        onValueChange={setUnit}
        options={[
          { value: "day", label: "Day" },
          { value: "week", label: "Week" },
          { value: "month", label: "Month" },
        ]}
      />
      <SegmentedControl
        label="Show as"
        value={view}
        onValueChange={setView}
        options={[
          { value: "list", label: "List", icon: <IconList />, iconOnly: true },
          { value: "grid", label: "Grid", icon: <IconLayoutGrid />, iconOnly: true },
        ]}
      />
    </div>
  );
}
