import * as React from "react";
import { Badge } from "@/registry/paradise/ui/badge";
import { Kanban, type KanbanColumn } from "@/registry/paradise/ui/kanban";

type Job = { id: string; title: string; customer: string };
const BOARD: KanbanColumn<Job>[] = [
  {
    id: "new",
    title: "To pick",
    cards: [
      { id: "SO-1051", title: "Seamless pipe 6 in", customer: "Acme Refinery" },
      { id: "SO-1052", title: "Weld neck flanges 4 in", customer: "Contoso Water" },
      { id: "SO-1053", title: "Spiral gaskets 6 in", customer: "Fabrikam Power" },
    ],
  },
  {
    id: "doing",
    title: "Packing",
    limit: 2,
    cards: [{ id: "SO-1048", title: "Butterfly valves 8 in", customer: "Litware Chemical" }],
  },
  { id: "done", title: "On the road", cards: [] },
];
export default function Demo() {
  const [columns, setColumns] = React.useState(BOARD);
  return (
    <Kanban
      label="Orders of this week"
      columns={columns}
      onColumnsChange={setColumns}
      cardName={(c) => c.id}
    >
      {(c) => (
        <>
          <p className="font-semibold">{c.title}</p>
          <p className="text-(length:--fs-small) text-muted-foreground">{c.customer}</p>
          <Badge className="mt-1.5">{c.id}</Badge>
        </>
      )}
    </Kanban>
  );
}
