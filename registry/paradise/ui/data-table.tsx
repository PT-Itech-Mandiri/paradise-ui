"use client";
import { IconArrowDown, IconArrowUp, IconArrowsSort } from "@tabler/icons-react";
import { cn } from "cn";
import * as React from "react";
import { focus } from "@/registry/paradise/lib/look";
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
}) {
  const [sort, setSort] = React.useState<Sort>(null);
  const [size, setSize] = React.useState(firstSize);
  const [place, setPlace] = React.useState({ page: 1, rows });
  const page = place.rows === rows ? place.page : 1;
  const setPage = (next: number) => setPlace({ page: next, rows });
  const sorted = React.useMemo(() => sortRows(rows, columns, sort), [rows, columns, sort]);
  const shown = sorted.slice((page - 1) * size, page * size);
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
        boxClassName={cn("min-h-0 flex-1 rounded-none", boxClassName)}
        aria-busy={loading || undefined}
        aria-rowcount={rows.length + 1}
      >
        <TableHead>
          <tr>
            {onSelectedChange && (
              <TableHeader className="w-10 pr-0!">
                <Checkbox
                  aria-label="Choose all rows on this page"
                  className="align-middle"
                  checked={shown.length > 0 && here === shown.length}
                  indeterminate={here > 0 && here < shown.length}
                  onCheckedChange={(on) => choose(shown.map(rowId), on)}
                />
              </TableHeader>
            )}
            {columns.map((c) => {
              const on = sort?.id === c.id;
              const Icon = on ? (sort.down ? IconArrowDown : IconArrowUp) : IconArrowsSort;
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
                        "group/sort inline-flex cursor-pointer items-center gap-1 rounded-(--r-item) py-1 font-semibold",
                        c.align === "end" && "flex-row-reverse",
                        focus,
                        "focus-visible:outline-current",
                      )}
                    >
                      {c.head}
                      <Icon
                        aria-hidden
                        className={cn("size-4", !on && "opacity-45 group-hover/sort:opacity-100")}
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
        <TableBody>
          {loading
            ? Array.from({ length: size }, (_, i) => (
                // oxlint-disable-next-line react/no-array-index-key
                <TableRow key={i}>
                  {onSelectedChange && <TableCell className="w-10 pr-0!" />}
                  {columns.map((c) => (
                    <TableCell key={c.id} className={c.className}>
                      <Skeleton className={cn("w-3/4", c.align === "end" && "ml-auto")} />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            : shown.map((r) => {
                const id = rowId(r);
                return (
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
                      <TableCell className="w-10 pr-0!">
                        <Checkbox
                          aria-label={`Choose ${rowName?.(r) ?? id}`}
                          className="align-middle"
                          checked={chosen.has(id)}
                          onCheckedChange={(on) => choose([id], on)}
                        />
                      </TableCell>
                    )}
                    {columns.map((c) => (
                      <TableCell key={c.id} align={c.align} className={c.className}>
                        {c.cell(r)}
                      </TableCell>
                    ))}
                  </TableRow>
                );
              })}
        </TableBody>
      </Table>
      {!loading && rows.length === 0 && empty}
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
