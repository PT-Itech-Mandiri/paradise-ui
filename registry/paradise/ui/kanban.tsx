"use client";
import { cn } from "cn";
import type * as React from "react";
import { Grip, heldLook, type Move, useSort } from "@/registry/paradise/lib/dnd";
import { useOrder } from "@/registry/paradise/lib/motion";

export type KanbanColumn<Card> = {
  id: string;
  title: string;
  /** The most cards it takes. A full column refuses another one. */
  limit?: number;
  cards: readonly Card[];
};

/**
 * Columns of cards. Cards move within a column and between columns, by the mouse, by their grip under a finger, or with the
 * keys: space picks up, up and down move, left and right change the column, escape puts it back.
 */
export function Kanban<Card extends { id: string }>({
  label,
  columns,
  onColumnsChange,
  cardName,
  children,
  empty = "No cards",
  disabled,
  className,
}: {
  label: string;
  columns: readonly KanbanColumn<Card>[];
  onColumnsChange: (columns: KanbanColumn<Card>[], move: Move) => void;
  cardName: (card: Card) => string;
  children: (card: Card) => React.ReactNode;
  empty?: React.ReactNode;
  disabled?: boolean;
  className?: string;
}) {
  const byId = new Map(columns.flatMap((c) => c.cards.map((card) => [card.id, card] as const)));
  const column = (id: string) => columns.find((c) => c.id === id);
  const sort = useSort({
    lanes: columns.map((c) => ({ id: c.id, ids: c.cards.map((card) => card.id) })),
    name: (id) => {
      const card = byId.get(id);
      return card ? cardName(card) : id;
    },
    laneName: (id) => column(id)?.title ?? id,
    takes: (id) => {
      const c = column(id);
      return !c || c.limit === undefined || c.cards.length < c.limit;
    },
    disabled,
    onMove: (move, lanes) =>
      onColumnsChange(
        columns.map((c) => ({
          ...c,
          cards: (lanes.find((l) => l.id === c.id)?.ids ?? []).flatMap((id) => {
            const card = byId.get(id);
            return card ? [card] : [];
          }),
        })),
        move,
      ),
  });
  return (
    <div data-slot="kanban" className={cn("w-full min-w-0", className)} {...sort.root}>
      {/* The board scrolls sideways in itself, never the page. */}
      <section aria-label={label} className="flex items-stretch gap-3 overflow-x-auto p-0.5 pb-2">
        {columns.map((c) => (
          <Column
            key={c.id}
            title={c.title}
            limit={c.limit}
            ids={sort.lanes.find((l) => l.id === c.id)?.ids ?? []}
            lane={sort.lane(c.id)}
            empty={empty}
          >
            {(id) => {
              const card = byId.get(id);
              if (!card) return null;
              return (
                <li
                  key={id}
                  className={cn(
                    "flex min-w-0 items-start gap-1 rounded-[min(var(--r-control),14px)] border border-border bg-card py-2 pr-1.5 pl-3 text-(length:--fs-control) text-card-foreground select-none",
                    !disabled && "cursor-grab",
                    heldLook,
                  )}
                  {...sort.item(id)}
                >
                  <div className="min-w-0 flex-1 py-0.5 wrap-anywhere">{children(card)}</div>
                  <Grip {...sort.handle(id)} />
                </li>
              );
            }}
          </Column>
        ))}
      </section>
      {sort.announcer}
    </div>
  );
}
function Column({
  title,
  limit,
  ids,
  lane,
  empty,
  children,
}: {
  title: string;
  limit?: number;
  ids: readonly string[];
  lane: { "data-sort-lane": string };
  empty: React.ReactNode;
  children: (id: string) => React.ReactNode;
}) {
  const list = useOrder<HTMLUListElement>(ids.join("\n"));
  const full = limit !== undefined && ids.length >= limit;
  return (
    <div
      data-slot="kanban-column"
      data-full={full ? "" : undefined}
      className="flex w-[min(16rem,82%)] shrink-0 grow basis-52 flex-col gap-2 rounded-(--r-box) border border-border bg-muted/50 p-2"
      {...lane}
    >
      <div className="flex items-center justify-between gap-2 px-1">
        <h3 className="truncate text-(length:--fs-control) font-semibold">{title}</h3>
        <span
          className={cn(
            "rounded-full border border-border bg-card px-2 text-(length:--fs-small) tabular-nums",
            full ? "border-warning font-semibold" : "text-muted-foreground",
          )}
        >
          {ids.length}
          {limit !== undefined && ` / ${limit}`}
          <span className="sr-only">{full ? " cards, full" : " cards"}</span>
        </span>
      </div>
      <ul
        ref={list}
        aria-label={title}
        className="relative m-0 flex max-h-96 min-h-20 flex-1 list-none flex-col gap-2 overflow-y-auto p-0.5"
      >
        {ids.map(children)}
        {ids.length === 0 && (
          <li className="grid min-h-16 flex-1 place-items-center rounded-[min(var(--r-control),14px)] border border-dashed border-input text-(length:--fs-small) text-muted-foreground">
            {empty}
          </li>
        )}
      </ul>
    </div>
  );
}
