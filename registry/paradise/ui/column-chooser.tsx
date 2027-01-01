"use client";
import { cn } from "cn";
import * as React from "react";
import { Checkbox } from "@/registry/paradise/ui/checkbox";
import { SortableList } from "@/registry/paradise/ui/sortable-list";

export type ChooserColumn = {
  id: string;
  label: string;
  hidden?: boolean;
  /** Always shown. It can still be moved. */
  locked?: boolean;
};
/**
 * Which columns a table shows, and in what order: tick to show, drag or use the grip to move. The last one that is shown
 * cannot be hidden. It is only the list, so it stands in a popover, a drawer or a page.
 */
export function ColumnChooser<Column extends ChooserColumn>({
  columns,
  onColumnsChange,
  label = "Columns",
  disabled,
  className,
}: {
  columns: readonly Column[];
  onColumnsChange: (columns: Column[]) => void;
  label?: string;
  disabled?: boolean;
  className?: string;
}) {
  const id = React.useId();
  const shown = columns.filter((c) => !c.hidden).length;
  return (
    <SortableList
      label={label}
      className={cn("min-w-0", className)}
      items={columns}
      itemId={(c) => c.id}
      itemName={(c) => c.label}
      onItemsChange={(next) => onColumnsChange(next)}
      disabled={disabled}
    >
      {(column) => (
        <span className="flex min-h-6 min-w-0 items-center gap-2.5">
          <Checkbox
            id={`${id}-${column.id}`}
            checked={column.locked || !column.hidden}
            disabled={disabled || column.locked || (shown === 1 && !column.hidden)}
            onCheckedChange={(on) =>
              onColumnsChange(columns.map((c) => (c.id === column.id ? { ...c, hidden: !on } : c)))
            }
          />
          {/* Beside the box and not round it: the name ticks too, and a press on it does not start a drag. */}
          <label htmlFor={`${id}-${column.id}`} className="min-w-0 flex-1 cursor-pointer truncate">
            {column.label}
          </label>
        </span>
      )}
    </SortableList>
  );
}
