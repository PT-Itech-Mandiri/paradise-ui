"use client";
import { cn } from "cn";
import * as React from "react";
import { Grip, heldLook, type Lane, type Move, useSort } from "@/registry/paradise/lib/dnd";
import { focus } from "@/registry/paradise/lib/look";
import { useOrder } from "@/registry/paradise/lib/motion";
import { Pagination } from "@/registry/paradise/ui/pagination";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/paradise/ui/table";

export type EditColumn<Row> = {
  id: string;
  head: string;
  value: (row: Row) => string | number;
  /** Gives the row with the new value. With it the cell can be edited. */
  set?: (row: Row, value: string) => Row;
  type?: "text" | "number";
  /** What is shown when it is not edited. */
  cell?: (row: Row) => React.ReactNode;
  align?: "start" | "end";
};
export type RowGroup = { id: string; title: string };
const REST = "\u0000rest";

/** The rows in the order of the lanes. A row that changed lane gets its new group; no row is left out. */
export function arrangeRows<Row>(
  rows: readonly Row[],
  lanes: readonly Lane[],
  rowId: (row: Row) => string,
  setGroup?: (row: Row, group: string) => Row,
  groupOf?: (row: Row) => string,
): Row[] {
  const byId = new Map(rows.map((r) => [rowId(r), r]));
  return lanes.flatMap((lane) =>
    lane.ids.flatMap((id) => {
      const row = byId.get(id);
      if (row === undefined) return [];
      return lane.id !== REST && setGroup && groupOf && groupOf(row) !== lane.id
        ? [setGroup(row, lane.id)]
        : [row];
    }),
  );
}

/**
 * A table to work in: a cell is changed where it stands (click or enter, then enter keeps it and escape takes it back), rows
 * are put in order by their grip, and rows may stand in groups. The head and the first column stay while the rest scrolls.
 */
export function EditableTable<Row>({
  label,
  rows,
  columns,
  rowId,
  rowName,
  onRowsChange,
  groups,
  groupOf,
  setGroup,
  reorder = true,
  size,
  className,
  boxClassName,
}: {
  label: string;
  rows: readonly Row[];
  columns: readonly EditColumn<Row>[];
  rowId: (row: Row) => string;
  rowName?: (row: Row) => string;
  onRowsChange: (rows: Row[], move?: Move) => void;
  groups?: readonly RowGroup[];
  groupOf?: (row: Row) => string;
  /** Gives the row in another group. Without it a row stays in its own group. */
  setGroup?: (row: Row, group: string) => Row;
  reorder?: boolean;
  /** Rows on a page. */
  size?: number;
  className?: string;
  boxClassName?: string;
}) {
  const byId = new Map(rows.map((r) => [rowId(r), r]));
  const known = new Set(groups?.map((g) => g.id));
  const inGroup = (id: string) =>
    rows.filter((r) => (groups && groupOf ? groupOf(r) : "") === id).map(rowId);
  const rest = groups ? rows.filter((r) => !known.has(groupOf?.(r) ?? "")).map(rowId) : [];
  const all: readonly RowGroup[] = groups
    ? rest.length
      ? [...groups, { id: REST, title: "Other" }]
      : groups
    : [{ id: "", title: "" }];
  const name = (id: string) => {
    const row = byId.get(id);
    return row === undefined ? id : (rowName?.(row) ?? id);
  };
  const title = (id: string) => all.find((g) => g.id === id)?.title ?? "";
  const sort = useSort({
    lanes: all.map((g) => ({ id: g.id, ids: g.id === REST ? rest : inGroup(g.id) })),
    name,
    laneName: groups ? title : undefined,
    takes: (lane) => Boolean(setGroup) && lane !== REST,
    stacked: true,
    upright: true,
    disabled: !reorder,
    onMove: (move, lanes) => onRowsChange(arrangeRows(rows, lanes, rowId, setGroup, groupOf), move),
  });

  // Pages count rows, not the lines of the groups.
  const order = sort.lanes.flatMap((l) => l.ids);
  const [page, setPage] = React.useState(1);
  const pages = size ? Math.max(1, Math.ceil(order.length / size)) : 1;
  const heldAt = sort.held === null ? -1 : order.indexOf(sort.held);
  const now = size && heldAt >= 0 ? Math.floor(heldAt / size) + 1 : Math.min(page, pages);
  if (now !== page) setPage(now);
  const shown = new Set(size ? order.slice((now - 1) * size, now * size) : order);
  const before = (lane: string) =>
    sort.lanes
      .slice(
        0,
        sort.lanes.findIndex((l) => l.id === lane),
      )
      .reduce((n, l) => n + l.ids.length, 0);

  const change = (id: string, set: (row: Row) => Row) =>
    onRowsChange(rows.map((r) => (rowId(r) === id ? set(r) : r)));

  return (
    <div
      data-slot="editable-table"
      className={cn("flex w-full min-w-0 flex-col", className)}
      {...sort.root}
    >
      <Table label={label} boxClassName={boxClassName}>
        <TableHead>
          <tr>
            {columns.map((c, i) => (
              <TableHeader
                key={c.id}
                align={c.align}
                className={cn(i === 0 && "sticky left-0 z-2 border-r")}
              >
                {c.head}
              </TableHeader>
            ))}
          </tr>
        </TableHead>
        {sort.lanes.map((lane) => {
          const ids = lane.ids.filter((id) => shown.has(id));
          const emptyHere =
            lane.ids.length === 0 &&
            (!size || Math.min(pages, Math.floor(before(lane.id) / size) + 1) === now);
          if (!ids.length && !emptyHere) return null;
          return (
            <Group
              key={lane.id}
              order={ids.join("\n")}
              title={groups ? title(lane.id) : null}
              count={lane.ids.length}
              wide={columns.length}
              lane={sort.lane(lane.id)}
            >
              {ids.map((id) => {
                const row = byId.get(id);
                if (row === undefined) return null;
                return (
                  <TableRow
                    key={id}
                    className={cn("bg-card! hover:bg-accent!", heldLook)}
                    {...sort.item(id)}
                  >
                    {columns.map((c, i) => {
                      const set = c.set;
                      const content = set ? (
                        <EditCell
                          label={`${c.head} of ${name(id)}`}
                          value={c.value(row)}
                          type={c.type}
                          align={c.align}
                          onCommit={(v) => change(id, (r) => set(r, v))}
                        >
                          {c.cell?.(row) ?? c.value(row)}
                        </EditCell>
                      ) : (
                        (c.cell?.(row) ?? c.value(row))
                      );
                      return (
                        <TableCell
                          key={c.id}
                          align={c.align}
                          className={cn(
                            i === 0 && "sticky left-0 z-1 border-r bg-inherit whitespace-nowrap",
                          )}
                        >
                          {i === 0 && reorder ? (
                            <span className="flex items-center gap-1.5">
                              <Grip className="-ml-1.5" {...sort.handle(id)} />
                              {content}
                            </span>
                          ) : (
                            content
                          )}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                );
              })}
            </Group>
          );
        })}
      </Table>
      {size !== undefined && order.length > size && (
        <Pagination
          page={now}
          total={order.length}
          size={size}
          onPageChange={setPage}
          className="border-t border-border px-(--box-x) py-2.5"
        />
      )}
      {sort.announcer}
    </div>
  );
}
function Group({
  order,
  title,
  count,
  wide,
  lane,
  children,
}: {
  order: string;
  title: string | null;
  count: number;
  wide: number;
  lane: { "data-sort-lane": string };
  children: React.ReactNode;
}) {
  const body = useOrder<HTMLTableSectionElement>(order);
  return (
    <TableBody ref={body} {...lane}>
      {title !== null && (
        <tr>
          <th
            scope="colgroup"
            colSpan={wide}
            className="border-b border-border bg-muted px-(--box-x) py-1.5 text-left text-(length:--fs-small) font-semibold"
          >
            <span className="sticky left-(--box-x)">
              {title} <span className="font-normal text-muted-foreground">({count})</span>
            </span>
          </th>
        </tr>
      )}
      {children}
      {count === 0 && (
        <tr>
          <td
            colSpan={wide}
            className="h-(--h-row) border-b border-border px-(--box-x) text-(length:--fs-small) text-muted-foreground"
          >
            No rows
          </td>
        </tr>
      )}
    </TableBody>
  );
}
function EditCell({
  label,
  value,
  type = "text",
  align = "start",
  onCommit,
  children,
}: {
  label: string;
  value: string | number;
  type?: "text" | "number";
  align?: "start" | "end";
  onCommit: (value: string) => void;
  children: React.ReactNode;
}) {
  const [draft, setDraft] = React.useState<string | null>(null);
  const open = React.useRef(false);
  const back = React.useRef(false);
  const button = React.useRef<HTMLButtonElement>(null);
  const wrong =
    draft !== null && type === "number" && !Number.isFinite(Number(draft || Number.NaN));
  /** Once only: leaving the field after enter or escape must not keep it a second time. */
  const close = (keep: boolean, focusBack: boolean) => {
    if (!open.current || draft === null) return;
    open.current = false;
    back.current = focusBack;
    setDraft(null);
    if (keep && !wrong && draft !== String(value)) onCommit(draft);
  };
  React.useLayoutEffect(() => {
    if (draft !== null || !back.current) return;
    back.current = false;
    button.current?.focus();
  }, [draft]);
  return (
    <span className="relative block min-w-0">
      <button
        ref={button}
        type="button"
        aria-label={`Edit ${label}: ${value}`}
        onClick={() => {
          open.current = true;
          setDraft(String(value));
        }}
        className={cn(
          "min-h-7 w-full cursor-text rounded-(--r-item) border border-transparent px-1.5 hover:border-input pointer-coarse:min-h-11",
          align === "end" ? "text-right" : "text-left",
          draft !== null && "invisible",
          focus,
        )}
      >
        {children}
      </button>
      {draft !== null && (
        <input
          // oxlint-disable-next-line jsx-a11y/no-autofocus
          autoFocus
          aria-label={label}
          aria-invalid={wrong || undefined}
          inputMode={type === "number" ? "decimal" : undefined}
          size={1}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onFocus={(e) => e.target.select()}
          onBlur={() => close(true, false)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              if (!wrong) close(true, true);
            } else if (e.key === "Escape") {
              e.preventDefault();
              e.stopPropagation();
              close(false, true);
            }
          }}
          className={cn(
            "absolute inset-0 w-full min-w-0 rounded-(--r-item) border border-input bg-card px-1.5 text-foreground outline-2 outline-ring aria-invalid:border-destructive aria-invalid:outline-destructive pointer-coarse:text-base",
            align === "end" && "text-right",
          )}
        />
      )}
    </span>
  );
}
