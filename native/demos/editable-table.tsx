import * as React from "react";
import { ScrollView } from "react-native";
import { Card } from "@/registry/paradise/ui/card";
import { type EditColumn, EditableTable } from "@/registry/paradise/ui/editable-table";

type Item = { id: string; item: string; rack: string; count: number; note: string; zone: string };
const ITEMS: Item[] = [
  { id: "p6", item: "Pipe 6 in", rack: "A-04", count: 42, note: "Bevelled", zone: "yard" },
  { id: "p2", item: "Pipe 2 in, 304L", rack: "A-09", count: 118, note: "", zone: "yard" },
  { id: "f4", item: "Flange 4 in", rack: "C-01", count: 260, note: "Oiled", zone: "store" },
  { id: "v8", item: "Valve 8 in", rack: "C-07", count: 14, note: "Crated", zone: "store" },
  { id: "g6", item: "Gasket 6 in", rack: "D-02", count: 900, note: "", zone: "store" },
];
const COLUMNS: EditColumn<Item>[] = [
  { id: "item", head: "Item", value: (l) => l.item },
  { id: "rack", head: "Rack", value: (l) => l.rack, set: (l, rack) => ({ ...l, rack }) },
  {
    id: "count",
    head: "Count",
    type: "number",
    align: "end",
    value: (l) => l.count,
    set: (l, v) => ({ ...l, count: Number(v) }),
  },
  { id: "note", head: "Note", value: (l) => l.note, set: (l, note) => ({ ...l, note }) },
];
export default function Demo() {
  const [items, setItems] = React.useState(ITEMS);
  return (
    <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
      <Card style={{ overflow: "hidden" }}>
        <EditableTable
          label="Count of the warehouse"
          rows={items}
          onRowsChange={setItems}
          columns={COLUMNS}
          rowId={(l) => l.id}
          rowName={(l) => l.item}
          groups={[
            { id: "yard", title: "Yard" },
            { id: "store", title: "Store" },
          ]}
          groupOf={(l) => l.zone}
          setGroup={(l, zone) => ({ ...l, zone })}
        />
      </Card>
    </ScrollView>
  );
}
