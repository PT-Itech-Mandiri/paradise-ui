import * as React from "react";
import { ScrollView } from "react-native";
import { Tree } from "@/registry/paradise/ui/tree";

export default function Demo() {
  const [at, setAt] = React.useState("rack-b");
  return (
    <ScrollView contentContainerStyle={{ padding: 16 }}>
      <Tree
        label="Places"
        selected={at}
        onSelect={(n) => setAt(n.id)}
        defaultOpen={["one"]}
        nodes={[
          {
            id: "one",
            label: "Warehouse 1",
            children: [
              { id: "rack-a", label: "Rack A", note: "310 t" },
              { id: "rack-b", label: "Rack B", note: "560 t" },
            ],
          },
          {
            id: "two",
            label: "Warehouse 2",
            children: [{ id: "valves", label: "Valves", note: "180 t" }],
          },
          { id: "yard", label: "Yard", note: "890 t" },
        ]}
      />
    </ScrollView>
  );
}
