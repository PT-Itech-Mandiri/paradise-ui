import * as React from "react";
import { Text } from "react-native";
import { letters, useTheme } from "@/registry/paradise/lib/theme";
import { Badge } from "@/registry/paradise/ui/badge";
import { Kanban, type KanbanColumn } from "@/registry/paradise/ui/kanban";

type Job = { id: string; title: string; place: string };
const BOARD: KanbanColumn<Job>[] = [
  {
    id: "new",
    title: "To pick",
    cards: [
      { id: "SO-1051", title: "Seamless pipe 6 in", place: "Rack A" },
      { id: "SO-1052", title: "Weld neck flanges 4 in", place: "Rack B" },
      { id: "SO-1053", title: "Spiral gaskets 6 in", place: "Shelf 3" },
    ],
  },
  {
    id: "doing",
    title: "Packing",
    limit: 2,
    cards: [{ id: "SO-1048", title: "Butterfly valves 8 in", place: "Bay 2" }],
  },
  { id: "done", title: "On the road", cards: [] },
];
export default function Demo() {
  const t = useTheme();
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
          <Text
            style={letters(t, { size: t.size.fsControl, weight: "600", ink: "cardForeground" })}
          >
            {c.title}
          </Text>
          <Text style={letters(t, { size: t.size.fsSmall, ink: "mutedForeground" })}>
            {c.place}
          </Text>
          <Badge style={{ marginTop: 6 }}>{c.id}</Badge>
        </>
      )}
    </Kanban>
  );
}
