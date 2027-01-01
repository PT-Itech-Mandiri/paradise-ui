import { IconColumns3 } from "@tabler/icons-react";
import * as React from "react";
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
  const [columns, setColumns] = React.useState(FIRST);
  return (
    <div className="flex flex-col items-start gap-3">
      <Popover>
        <PopoverTrigger render={<Button variant="outline" />}>
          <IconColumns3 aria-hidden />
          Columns
        </PopoverTrigger>
        <PopoverContent align="start">
          <PopoverTitle>Columns</PopoverTitle>
          <ColumnChooser columns={columns} onColumnsChange={setColumns} />
        </PopoverContent>
      </Popover>
      <p className="m-0 text-muted-foreground">
        Shown:{" "}
        {columns
          .filter((c) => !c.hidden)
          .map((c) => c.label)
          .join(", ")}
      </p>
    </div>
  );
}
