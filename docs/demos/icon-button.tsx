import { IconPlus, IconPrinter, IconTrash } from "@tabler/icons-react";
import { IconButton } from "@/registry/paradise/ui/icon-button";

export default function Demo() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <IconButton label="Print">
        <IconPrinter />
      </IconButton>
      <IconButton label="Add" variant="outline">
        <IconPlus />
      </IconButton>
      <IconButton label="Delete" variant="destructive" size="icon-sm">
        <IconTrash />
      </IconButton>
      <IconButton label="Add an order" variant="default" size="icon-lg">
        <IconPlus />
      </IconButton>
    </div>
  );
}
