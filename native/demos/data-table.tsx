import * as React from "react";
import { ScrollView, Text } from "react-native";
import { letters, useTheme } from "@/registry/paradise/lib/theme";
import { Badge } from "@/registry/paradise/ui/badge";
import { Card } from "@/registry/paradise/ui/card";
import { type Column, DataTable } from "@/registry/paradise/ui/data-table";

type Row = { id: string; area: string; tons: number; late: boolean };
const ROWS: Row[] = Array.from({ length: 34 }, (_, i) => ({
  id: `SO-${1034 - i}`,
  area: ["Yard", "Store", "Workshop"][i % 3] ?? "",
  tons: ((i * 37) % 190) / 10 + 0.4,
  late: i % 5 === 0,
}));
function Bold({ children }: { children: string }) {
  const t = useTheme();
  return <Text style={letters(t, { size: t.size.fsControl, weight: "700" })}>{children}</Text>;
}
const COLUMNS: Column<Row>[] = [
  { id: "id", head: "Order", cell: (r) => <Bold>{r.id}</Bold>, sort: (r) => r.id },
  { id: "area", head: "Area", cell: (r) => r.area, sort: (r) => r.area },
  { id: "tons", head: "Tons", cell: (r) => r.tons.toFixed(1), sort: (r) => r.tons, align: "end" },
  {
    id: "state",
    head: "State",
    cell: (r) => (
      <Badge variant={r.late ? "destructive" : "success"}>{r.late ? "Late" : "On time"}</Badge>
    ),
  },
];
export default function Demo() {
  const [chosen, setChosen] = React.useState<ReadonlySet<string>>(new Set(["SO-1033"]));
  return (
    <ScrollView contentContainerStyle={{ padding: 16 }}>
      <Card style={{ overflow: "hidden" }}>
        <DataTable
          label="Orders"
          noun="orders"
          rows={ROWS}
          columns={COLUMNS}
          rowId={(r) => r.id}
          size={5}
          selected={chosen}
          onSelectedChange={setChosen}
          detail={(r) => (r.late ? "The truck did not leave. Call the driver." : null)}
        />
      </Card>
    </ScrollView>
  );
}
