import * as React from "react";
import { Text, View } from "react-native";
import { letters, useTheme } from "@/registry/paradise/lib/theme";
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
  const t = useTheme();
  const [steps, setSteps] = React.useState(STEPS);
  return (
    <SortableList
      label="Steps of the job"
      style={{ maxWidth: 448 }}
      items={steps}
      itemId={(s) => s.id}
      itemName={(s) => s.name}
      onItemsChange={setSteps}
    >
      {(s) => (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Text
            numberOfLines={1}
            style={[letters(t, { size: t.size.fsControl, ink: "cardForeground" }), { flex: 1 }]}
          >
            {s.name}
          </Text>
          <Badge>{s.who}</Badge>
        </View>
      )}
    </SortableList>
  );
}
