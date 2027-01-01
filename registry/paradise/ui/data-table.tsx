"use client";
import { IconArrowsSort, IconArrowUp, IconChevronRight } from "@tabler/icons-react";
import { cn } from "cn";
import * as React from "react";
import { focus } from "@/registry/paradise/lib/look";
import { play, Presence, useOrder } from "@/registry/paradise/lib/motion";
import { Button } from "@/registry/paradise/ui/button";
import { Checkbox } from "@/registry/paradise/ui/checkbox";
import { Pagination } from "@/registry/paradise/ui/pagination";
import { Skeleton } from "@/registry/paradise/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/paradise/ui/table";

export type Column<Row> = {
  id: string;
  head: string;
  cell: (row: Row) => React.ReactNode;
  /** Gives what to sort by. Without it the column does not sort. */
  sort?: (row: Row) => string | number;
  align?: "start" | "end";
  className?: string;
};
export type Sort = { id: string; down: boolean } | null;
/** Sorts a copy. Words by the language of the reader, numbers by size, and equal rows stay in their order. */
export function sortRows<Row>(
  rows: readonly Row[],
  columns: readonly Column<Row>[],
  sort: Sort,
): Row[] {
  const by = sort && columns.find((c) => c.id === sort.id)?.sort;
  if (!by) return [...rows];
  const turn = sort.down ? -1 : 1;
  return [...rows].sort((a, b) => {
    const [x, y] = [by(a), by(b)];
    return (
      turn *
      (typeof x === "number" && typeof y === "number"
        ? x - y
        : String(x).localeCompare(String(y), undefined, { numeric: true }))
    );
  });
}
/**
 * Rows that sort, can be chosen and come in numbered pages. Filter the rows before you give them: whatever sits above the
 * table (search, tags, a date) decides what is in it, and a new set of rows starts at page one.
 */
export function DataTable<Row>({
  label,
  rows,
  columns,
  rowId,
  rowName,
  size: firstSize = 10,
  selected,
  onSelectedChange,
  onRowClick,
  active,
  loading = false,
  empty,
  noun,
  className,
  boxClassName,
  detail,
}: {
  label: string;
  rows: readonly Row[];
  columns: readonly Column<Row>[];
  rowId: (row: Row) => string;
  /** What the checkbox of a row is called. */
  rowName?: (row: Row) => string;
  size?: number;
  selected?: ReadonlySet<string>;
  onSelectedChange?: (ids: ReadonlySet<string>) => void;
  onRowClick?: (row: Row) => void;
  /** The row that is open beside the table. */
  active?: string | null;
  loading?: boolean;
  empty?: React.ReactNode;
  noun?: string;
  className?: string;
  boxClassName?: string;
  /** What a row shows under itself when it is opened. Null for a row without more. */
  detail?: (row: Row) => React.ReactNode;
}) {
  const [sort, setSort] = React.useState<Sort>(null);
  const [size, setSize] = React.useState(firstSize);
  const [place, setPlace] = React.useState({ page: 1, rows });
  const page = place.rows === rows ? place.page : 1;
  /** Only the head is left of the table, and the words stand in the middle of what is free. */
  const none = !loading && rows.length === 0 && Boolean(empty);
  const setPage = (next: number) => setPlace({ page: next, rows });
  const sorted = React.useMemo(() => sortRows(rows, columns, sort), [rows, columns, sort]);
  const shown = sorted.slice((page - 1) * size, page * size);
  // A row that moves makes the browser look at every cell in it again, so only a short table lets each row go its own way.
  const body = useOrder<HTMLTableSectionElement>(loading || sorted, { most: 12 });
  // Other columns, and with them another width for each: nothing can glide there, so the table fades over to it.
  const heads = columns.map((c) => c.id).join(" ");
  const had = React.useRef(heads);
  React.useLayoutEffect(() => {
    if (had.current === heads) return;
    had.current = heads;
    const table = body.current?.parentElement;
    if (table) play(table, [{ opacity: 0.35 }, { opacity: 1 }], "--m-pop", "--ease");
  }, [heads, body]);
  const [opened, setOpened] = React.useState<ReadonlySet<string>>(new Set());
  const fold = (id: string) =>
    setOpened((o) => {
      const next = new Set(o);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  const wide = columns.length + (onSelectedChange ? 1 : 0) + 1;
  const chosen = selected ?? new Set<string>();
  const here = shown.filter((r) => chosen.has(rowId(r))).length;
  const choose = (ids: string[], on: boolean) => {
    const next = new Set(chosen);
    for (const id of ids)
      if (on) next.add(id);
      else next.delete(id);
    onSelectedChange?.(next);
  };
  const turn = (id: string) => {
    setSort((s) => (s?.id !== id ? { id, down: false } : s.down ? null : { id, down: true }));
    setPage(1);
  };
  return (
    <div data-slot="data-table" className={cn("flex min-h-0 min-w-0 flex-col", className)}>
      <Table
        label={label}
        boxClassName={cn("min-h-0 rounded-none", !none && "flex-1", boxClassName)}
        aria-busy={loading || undefined}
        aria-rowcount={rows.length + 1}
      >
        <TableHead>
          <tr>
            {onSelectedChange && (
              <TableHeader className="w-10 pr-[calc(var(--cell-line)*10)]!">
                <Checkbox
                  aria-label="Choose all rows on this page"
                  className="align-middle"
                  checked={shown.length > 0 && here === shown.length}
                  indeterminate={here > 0 && here < shown.length}
                  onCheckedChange={(on) => choose(shown.map(rowId), on)}
                />
              </TableHeader>
            )}
            {detail && (
              <TableHeader className="w-10 pr-[calc(var(--cell-line)*10)]!">
                <span className="sr-only">More</span>
              </TableHeader>
            )}
            {columns.map((c) => {
              const on = sort?.id === c.id;
              const Icon = on ? IconArrowUp : IconArrowsSort;
              return (
                <TableHeader
                  key={c.id}
                  align={c.align}
                  className={c.className}
                  aria-sort={
                    on ? (sort.down ? "descending" : "ascending") : c.sort ? "none" : undefined
                  }
                >
                  {c.sort ? (
                    <button
                      type="button"
                      onClick={() => turn(c.id)}
                      className={cn(
                        "group/sort inline-flex cursor-pointer items-center gap-1 rounded-(--r-item) py-0.5 font-semibold",
                        c.align === "end" && "flex-row-reverse",
                        focus,
                        // A head may be low, and what scrolls cuts off what stands out of it.
                        "focus-visible:outline-offset-1 focus-visible:outline-current",
                      )}
                    >
                      {c.head}
                      <Icon
                        aria-hidden
                        className={cn(
                          "size-4 transition-[rotate,opacity] duration-(--m-glide) ease-(--ease-glide)",
                          !on && "opacity-45 group-hover/sort:opacity-100",
                          on && sort.down && "rotate-180",
                        )}
                      />
                    </button>
                  ) : (
                    c.head
                  )}
                </TableHeader>
              );
            })}
          </tr>
        </TableHead>
        <TableBody ref={body} className="[&>tr]:bg-card">
          {loading
            ? Array.from({ length: size }, (_, i) => (
                // oxlint-disable-next-line react/no-array-index-key
                <TableRow key={i}>
                  {onSelectedChange && (
                    <TableCell className="w-10 pr-[calc(var(--cell-line)*10)]!" />
                  )}
                  {detail && <TableCell className="w-10 pr-[calc(var(--cell-line)*10)]!" />}
                  {columns.map((c) => (
                    <TableCell key={c.id} className={c.className}>
                      <Skeleton className={cn("w-3/4", c.align === "end" && "ml-auto")} />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            : shown.map((r) => {
                const id = rowId(r);
                const more = detail?.(r);
                const isOpen = opened.has(id);
                const row = (
                  <TableRow
                    key={id}
                    selected={chosen.has(id) || active === id}
                    onClick={
                      onRowClick &&
                      ((e) =>
                        (e.target as Element).closest("a,button,[role=checkbox],input") ||
                        onRowClick(r))
                    }
                    className={onRowClick && "cursor-pointer"}
                  >
                    {onSelectedChange && (
                      <TableCell className="w-10 pr-[calc(var(--cell-line)*10)]!">
                        <Checkbox
                          aria-label={`Choose ${rowName?.(r) ?? id}`}
                          className="align-middle"
                          checked={chosen.has(id)}
                          onCheckedChange={(on) => choose([id], on)}
                        />
                      </TableCell>
                    )}
                    {detail && (
                      <TableCell className="w-10 pr-[calc(var(--cell-line)*10)]!">
                        {more && (
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-expanded={isOpen}
                            aria-label={`More of ${rowName?.(r) ?? id}`}
                            onClick={() => fold(id)}
                            className="-my-1 focus-visible:-outline-offset-1 aria-expanded:bg-transparent"
                          >
                            <IconChevronRight
                              aria-hidden
                              className={cn(
                                "transition-[rotate] duration-(--m-glide) ease-(--ease-glide)",
                                isOpen && "rotate-90",
                              )}
                            />
                          </Button>
                        )}
                      </TableCell>
                    )}
                    {columns.map((c) => (
                      <TableCell key={c.id} align={c.align} className={c.className}>
                        {c.cell(r)}
                      </TableCell>
                    ))}
                  </TableRow>
                );
                return more
                  ? [
                      row,
                      <Detail key={`${id} more`} open={isOpen} wide={wide}>
                        {more}
                      </Detail>,
                    ]
                  : row;
              })}
        </TableBody>
      </Table>
      {none && (
        <div className="my-auto transition-opacity duration-(--m-pop) starting:opacity-0">
          {empty}
        </div>
      )}
      {rows.length > 0 && (
        <Pagination
          page={page}
          total={rows.length}
          size={size}
          noun={noun}
          onPageChange={setPage}
          onSizeChange={(s) => {
            setSize(s);
            setPage(1);
          }}
          className="border-t border-border px-(--box-x) py-2.5"
        />
      )}
    </div>
  );
}
/** The row under a row. It is there while it is open or on its way. */
function Detail({
  open,
  wide,
  children,
}: {
  open: boolean;
  wide: number;
  children: React.ReactNode;
}) {
  const [here, setHere] = React.useState(open);
  if (open && !here) setHere(true);
  if (!here) return null;
  return (
    <tr data-detail="" data-slot="table-detail">
      <td colSpan={wide} className="p-0">
        <Presence appear onEmpty={() => setHere(false)}>
          {open && (
            <div key="more" className="border-b border-border bg-muted/50 px-(--box-x) py-3">
              {children}
            </div>
          )}
        </Presence>
      </td>
    </tr>
  );
}
