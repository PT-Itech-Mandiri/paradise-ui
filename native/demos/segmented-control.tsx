import * as React from "react";
import { View } from "react-native";
import { IconLayoutGrid, IconList } from "@/registry/paradise/lib/icons";
import { SegmentedControl } from "@/registry/paradise/ui/segmented-control";

export default function Demo() {
  const [unit, setUnit] = React.useState<"day" | "week" | "month">("week");
  const [view, setView] = React.useState<"list" | "grid">("list");
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 16 }}>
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
    </View>
  );
}
