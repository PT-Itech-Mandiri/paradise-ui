import * as React from "react";
import { Badge } from "@/registry/paradise/ui/badge";
import { Card } from "@/registry/paradise/ui/card";
import { type Column, DataTable } from "@/registry/paradise/ui/data-table";

type Row = { id: string; customer: string; tons: number; late: boolean };
const ROWS: Row[] = Array.from({ length: 34 }, (_, i) => ({
  id: `SO-${1034 - i}`,
  customer: ["Acme Refinery", "Contoso Water", "Fabrikam Power"][i % 3] ?? "",
  tons: ((i * 37) % 190) / 10 + 0.4,
  late: i % 5 === 0,
}));
const COLUMNS: Column<Row>[] = [
  { id: "id", head: "Order", cell: (r) => <b>{r.id}</b>, sort: (r) => r.id },
  { id: "customer", head: "Customer", cell: (r) => r.customer, sort: (r) => r.customer },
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
    <Card className="w-full max-w-2xl">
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
  );
}
