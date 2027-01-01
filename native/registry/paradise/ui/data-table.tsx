import * as React from "react";
import {
  Pressable,
  type StyleProp,
  Text,
  useWindowDimensions,
  View,
  type ViewStyle,
} from "react-native";
import Animated from "react-native-reanimated";
import { wordsOf } from "@/registry/paradise/lib/children";
import { seen } from "@/registry/paradise/lib/colour";
import { tableLook } from "@/registry/paradise/lib/data-look";
import { IconArrowsSort, IconArrowUp, IconChevronRight } from "@/registry/paradise/lib/icons";
import { letters, moves, useTheme } from "@/registry/paradise/lib/theme";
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
  wordsWidth,
} from "@/registry/paradise/ui/table";

export type Column<Row> = {
  id: string;
  head: string;
  cell: (row: Row) => React.ReactNode;
  /** Gives what to sort by. Without it the column does not sort. */
  sort?: (row: Row) => string | number;
  align?: "start" | "end";
  /** The least room the column gets, when its words do not tell. */
  width?: number;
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
const FADE = { from: { opacity: 0 }, to: { opacity: 1 } };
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
  style,
  boxStyle,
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
  style?: StyleProp<ViewStyle>;
  /** Of the box that scrolls. Give it a height and the head stays. */
  boxStyle?: StyleProp<ViewStyle>;
  /** What a row shows under itself when it is opened. Null for a row without more. */
  detail?: (row: Row) => React.ReactNode;
}) {
  const t = useTheme();
  const look = tableLook(t);
  const scale = useWindowDimensions().fontScale || 1;
  const [sort, setSort] = React.useState<Sort>(null);
  const [size, setSize] = React.useState(firstSize);
  const [place, setPlace] = React.useState({ page: 1, rows });
  const page = place.rows === rows ? place.page : 1;
  /** Only the head is left of the table, and the words stand in the middle of what is free. */
  const none = !loading && rows.length === 0 && Boolean(empty);
  const setPage = (next: number) => setPlace({ page: next, rows });
  const sorted = React.useMemo(() => sortRows(rows, columns, sort), [rows, columns, sort]);
  const shown = sorted.slice((page - 1) * size, page * size);
  // Every page gets the same columns, so nothing jumps from page to page.
  const widths = React.useMemo(
    () =>
      columns.map((c) => {
        let most = wordsWidth(c.head, t.size.fsSmall * scale) + (c.sort ? 20 : 0);
        for (const r of rows) {
          const node = c.cell(r);
          const extra = typeof node === "object" ? 20 : 0;
          const words = wordsOf(node);
          most = Math.max(
            most,
            Math.min(220, wordsWidth(words, t.size.fsControl * scale) + (words ? extra : 24)),
          );
        }
        return Math.max(c.width ?? 0, most);
      }),
    [columns, rows, t.size.fsSmall, t.size.fsControl, scale],
  );
  const [opened, setOpened] = React.useState<ReadonlySet<string>>(new Set());
  const fold = (id: string) =>
    setOpened((o) => {
      const next = new Set(o);
      if (!next.delete(id)) next.add(id);
      return next;
    });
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
  const ink = look.headInk;
  return (
    <View style={[{ minWidth: 0, minHeight: 0 }, style]}>
      <Table label={label} busy={loading} rows={rows.length} style={boxStyle}>
        <TableHead>
          <TableRow>
            {onSelectedChange && (
              <TableHeader width={24}>
                <Checkbox
                  accessibilityLabel="Choose all rows on this page"
                  checked={shown.length > 0 && here === shown.length}
                  indeterminate={here > 0 && here < shown.length}
                  onCheckedChange={(on) => choose(shown.map(rowId), on)}
                />
              </TableHeader>
            )}
            {detail && (
              <TableHeader width={28}>
                <View accessible accessibilityLabel="More" />
              </TableHeader>
            )}
            {columns.map((c, i) => {
              const on = sort?.id === c.id;
              const Icon = on ? IconArrowUp : IconArrowsSort;
              const mark = c.sort && (
                <Animated.View
                  key="mark"
                  style={[
                    moves(t, ["transform", "opacity"], t.time.pop),
                    {
                      opacity: on ? 1 : 0.45,
                      transform: [{ rotate: on && sort.down ? "180deg" : "0deg" }],
                    },
                  ]}
                >
                  <Icon color={ink} size={16} />
                </Animated.View>
              );
              return (
                <TableHeader
                  key={c.id}
                  align={c.align}
                  width={widths[i]}
                  sorted={
                    on ? (sort.down ? "descending" : "ascending") : c.sort ? "none" : undefined
                  }
                  onSort={c.sort ? () => turn(c.id) : undefined}
                >
                  {c.align === "end" ? [mark, c.head] : [c.head, mark]}
                </TableHeader>
              );
            })}
          </TableRow>
        </TableHead>
        <TableBody>
          {loading
            ? Array.from({ length: size }, (_, i) => (
                // oxlint-disable-next-line react/no-array-index-key
                <TableRow key={i}>
                  {onSelectedChange && <TableCell width={24} />}
                  {detail && <TableCell width={28} />}
                  {columns.map((c, j) => (
                    <TableCell key={c.id} width={widths[j]}>
                      <Skeleton
                        style={{
                          width: "75%",
                          alignSelf: c.align === "end" ? "flex-end" : "flex-start",
                        }}
                      />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            : shown.map((r, n) => {
                const id = rowId(r);
                const more = detail?.(r);
                const isOpen = opened.has(id);
                const name = rowName?.(r) ?? id;
                return (
                  <View key={id}>
                    <TableRow
                      selected={chosen.has(id) || active === id}
                      onPress={onRowClick && (() => onRowClick(r))}
                    >
                      {onSelectedChange && (
                        <TableCell width={24}>
                          <Checkbox
                            accessibilityLabel={`Choose ${name}`}
                            checked={chosen.has(id)}
                            onCheckedChange={(on) => choose([id], on)}
                          />
                        </TableCell>
                      )}
                      {detail && (
                        <TableCell width={28}>
                          {more ? (
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              aria-expanded={isOpen}
                              accessibilityLabel={`More of ${name}`}
                              onPress={() => fold(id)}
                              style={{ marginVertical: -4, minWidth: 28 }}
                            >
                              <Animated.View
                                style={[
                                  moves(t, ["transform"], t.time.pop),
                                  {
                                    transform: [
                                      { rotate: isOpen ? "90deg" : t.rtl ? "180deg" : "0deg" },
                                    ],
                                  },
                                ]}
                              >
                                <IconChevronRight color={t.colors.foreground} size={16} />
                              </Animated.View>
                            </Button>
                          ) : null}
                        </TableCell>
                      )}
                      {columns.map((c, j) => {
                        const content = c.cell(r);
                        // The row can be pressed, and a screen reader finds the same press on its first column.
                        const lead = j === 0 && onRowClick;
                        return (
                          <TableCell key={c.id} align={c.align} width={widths[j]}>
                            {lead ? (
                              <Pressable
                                accessibilityRole="button"
                                accessibilityLabel={name}
                                hitSlop={10}
                                onPress={() => onRowClick(r)}
                              >
                                {typeof content === "object" ? (
                                  content
                                ) : (
                                  <Text style={letters(t, { size: t.size.fsControl })}>
                                    {content}
                                  </Text>
                                )}
                              </Pressable>
                            ) : (
                              content
                            )}
                          </TableCell>
                        );
                      })}
                    </TableRow>
                    {more && isOpen ? (
                      <Animated.View
                        style={[
                          {
                            paddingHorizontal: t.boxPad || t.size.padCell,
                            paddingVertical: 12,
                            backgroundColor: seen(t.colors.muted, 0.5),
                            borderBottomWidth: n === shown.length - 1 ? 0 : 1,
                            borderColor: t.colors.border,
                          },
                          !t.still && { animationName: FADE, animationDuration: t.time.pop },
                        ]}
                      >
                        {typeof more === "object" ? (
                          more
                        ) : (
                          <Text style={letters(t, { size: t.size.fsControl })}>{more}</Text>
                        )}
                      </Animated.View>
                    ) : null}
                  </View>
                );
              })}
        </TableBody>
      </Table>
      {none && <View>{empty}</View>}
      {rows.length > 0 && (
        <Pagination
          page={page}
          total={rows.length}
          size={size}
          noun={noun}
          onPageChange={setPage}
          onSizeChange={(n) => {
            setSize(n);
            setPage(1);
          }}
          style={{
            borderTopWidth: 1,
            borderColor: t.colors.border,
            paddingHorizontal: t.boxPad,
            paddingVertical: 10,
          }}
        />
      )}
    </View>
  );
}
