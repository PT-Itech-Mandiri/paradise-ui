"use client";
import { cn } from "cn";
import type * as React from "react";
import { Grip, heldLook, type Move, useSort } from "@/registry/paradise/lib/dnd";
import { useOrder } from "@/registry/paradise/lib/motion";

export type BentoItem = {
  id: string;
  /** What it is called when it is moved. */
  name: string;
  /** Columns it takes of four. Narrower boxes give it what they have. */
  cols?: 1 | 2 | 4;
  rows?: 1 | 2;
};
const COLS = {
  1: "",
  2: "@md:col-span-2",
  4: "@md:col-span-2 @3xl:col-span-4",
};

/**
 * Tiles of different sizes in a grid that follows the room it is given: one column, two, then four. With `onItemsChange`
 * the tiles can be put in another order, by the mouse, by their grip or with the keys.
 */
export function Bento<Item extends BentoItem>({
  label,
  items,
  onItemsChange,
  children,
  className,
}: {
  label: string;
  items: readonly Item[];
  onItemsChange?: (items: Item[], move: Move) => void;
  children: (item: Item) => React.ReactNode;
  className?: string;
}) {
  const byId = new Map(items.map((i) => [i.id, i]));
  const sort = useSort({
    lanes: [{ id: "grid", ids: [...byId.keys()] }],
    name: (id) => byId.get(id)?.name ?? id,
    grid: true,
    disabled: !onItemsChange,
    onMove: (move, lanes) =>
      onItemsChange?.(
        (lanes[0]?.ids ?? []).flatMap((id) => {
          const item = byId.get(id);
          return item ? [item] : [];
        }),
        move,
      ),
  });
  const ids = sort.lanes[0]?.ids ?? [];
  const grid = useOrder<HTMLUListElement>(ids.join("\n"));
  return (
    <div data-slot="bento" className={cn("@container w-full min-w-0", className)} {...sort.root}>
      <ul
        ref={grid}
        aria-label={label}
        className="relative m-0 grid list-none auto-rows-[minmax(8rem,auto)] grid-cols-1 gap-(--gap-box) p-0 @md:grid-cols-2 @3xl:grid-cols-4"
        {...sort.lane("grid")}
      >
        {ids.map((id) => {
          const item = byId.get(id);
          if (!item) return null;
          return (
            <li
              key={id}
              className={cn(
                "relative flex min-w-0 flex-col overflow-hidden rounded-(--r-box) border-(length:--bw-box) border-solid border-edge bg-card text-card-foreground shadow-(--sh-box)",
                COLS[item.cols ?? 1],
                item.rows === 2 && "row-span-2",
                onItemsChange && "cursor-grab select-none",
                heldLook,
              )}
              {...sort.item(id)}
            >
              {onItemsChange && <Grip className="absolute top-2 right-2" {...sort.handle(id)} />}
              <div
                className={cn(
                  "flex min-w-0 flex-1 flex-col px-(--box-x) py-(--pad-box)",
                  onItemsChange && "pr-11",
                )}
              >
                {children(item)}
              </div>
            </li>
          );
        })}
      </ul>
      {sort.announcer}
    </div>
  );
}
