"use client";
import { cn } from "cn";
import * as React from "react";
import { Grip, heldLook, type Move, useSort } from "@/registry/paradise/lib/dnd";
import { useOrder } from "@/registry/paradise/lib/motion";
import { Pagination } from "@/registry/paradise/ui/pagination";

/**
 * Lines that are put in order: drag one with the mouse or by its grip, or pick it up with space and move it with the arrows.
 * With `size` it comes in numbered pages, and a line carried past the end of a page takes the page with it.
 */
export function SortableList<Item>({
  label,
  items,
  itemId,
  itemName,
  onItemsChange,
  children,
  size,
  disabled,
  className,
}: {
  label: string;
  items: readonly Item[];
  itemId: (item: Item) => string;
  itemName: (item: Item) => string;
  onItemsChange: (items: Item[], move: Move) => void;
  children: (item: Item) => React.ReactNode;
  size?: number;
  disabled?: boolean;
  className?: string;
}) {
  const byId = new Map(items.map((i) => [itemId(i), i]));
  const sort = useSort({
    lanes: [{ id: "list", ids: [...byId.keys()] }],
    upright: true,
    name: (id) => {
      const item = byId.get(id);
      return item ? itemName(item) : id;
    },
    disabled,
    onMove: (move, lanes) =>
      onItemsChange(
        (lanes[0]?.ids ?? []).flatMap((id) => {
          const item = byId.get(id);
          return item === undefined ? [] : [item];
        }),
        move,
      ),
  });
  const ids = sort.lanes[0]?.ids ?? [];
  const [page, setPage] = React.useState(1);
  const pages = size ? Math.max(1, Math.ceil(ids.length / size)) : 1;
  const heldAt = sort.held === null ? -1 : ids.indexOf(sort.held);
  const now = size && heldAt >= 0 ? Math.floor(heldAt / size) + 1 : Math.min(page, pages);
  if (now !== page) setPage(now);
  const shown = size ? ids.slice((now - 1) * size, now * size) : ids;
  const list = useOrder<HTMLUListElement>(shown.join("\n"));
  return (
    <div
      data-slot="sortable-list"
      className={cn("flex w-full min-w-0 flex-col gap-3", className)}
      {...sort.root}
    >
      <ul
        ref={list}
        aria-label={label}
        className="relative m-0 flex list-none flex-col gap-1.5 p-0"
        {...sort.lane("list")}
      >
        {shown.map((id) => {
          const item = byId.get(id);
          if (item === undefined) return null;
          return (
            <li
              key={id}
              className={cn(
                "flex min-w-0 items-center gap-2 rounded-[min(var(--r-control),14px)] border border-border bg-card py-2 pr-3 pl-1.5 text-(length:--fs-control) text-card-foreground select-none",
                !disabled && "cursor-grab",
                heldLook,
              )}
              {...sort.item(id)}
            >
              <Grip {...sort.handle(id)} />
              <div className="min-w-0 flex-1">{children(item)}</div>
            </li>
          );
        })}
      </ul>
      {size !== undefined && ids.length > size && (
        <Pagination page={now} total={ids.length} size={size} onPageChange={setPage} />
      )}
      {sort.announcer}
    </div>
  );
}
