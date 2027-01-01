import * as React from "react";
import { ScrollView, Text } from "react-native";
import { IconColumns3 } from "@/registry/paradise/lib/icons";
import { letters, useTheme } from "@/registry/paradise/lib/theme";
import { Button } from "@/registry/paradise/ui/button";
import { type ChooserColumn, ColumnChooser } from "@/registry/paradise/ui/column-chooser";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/registry/paradise/ui/popover";

const FIRST: ChooserColumn[] = [
  { id: "task", label: "Task", locked: true },
  { id: "owner", label: "Owner" },
  { id: "due", label: "Due date" },
  { id: "status", label: "Status" },
  { id: "notes", label: "Notes", hidden: true },
];
export default function Demo() {
  const t = useTheme();
  const [columns, setColumns] = React.useState(FIRST);
  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 12, alignItems: "flex-start" }}>
      <Popover>
        <PopoverTrigger render={<Button variant="outline" />}>
          <IconColumns3 />
          Columns
        </PopoverTrigger>
        <PopoverContent align="start">
          <PopoverTitle>Columns</PopoverTitle>
          <ColumnChooser columns={columns} onColumnsChange={setColumns} />
        </PopoverContent>
      </Popover>
      <Text style={letters(t, { size: t.size.fsControl, ink: "mutedForeground" })}>
        {`Shown: ${columns
          .filter((c) => !c.hidden)
          .map((c) => c.label)
          .join(", ")}`}
      </Text>
    </ScrollView>
  );
}
