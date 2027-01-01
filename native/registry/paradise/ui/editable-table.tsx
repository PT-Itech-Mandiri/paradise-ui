import * as React from "react";
import { Platform, type StyleProp, Text, TextInput, View, type ViewStyle } from "react-native";
import { tableLook } from "@/registry/paradise/lib/data-look";
import { Press } from "@/registry/paradise/lib/press";
import { Grip, type Lane, type Move, placeOf, useSort } from "@/registry/paradise/lib/sort";
import { FONTS, letters, TOUCH, useTheme, web } from "@/registry/paradise/lib/theme";
import { Pagination } from "@/registry/paradise/ui/pagination";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  wordsWidth,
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
 * A table to work in: a cell is changed where it stands (press it, then enter keeps it), rows are put in order by their grip,
 * and rows may stand in groups. The head stays, and the first column stays while the rest scrolls sideways.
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
  style,
  boxStyle,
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
  style?: StyleProp<ViewStyle>;
  /** Of the box that scrolls. Give it a height and the head stays. */
  boxStyle?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const look = tableLook(t);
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
  const takes = (lane: string) => Boolean(setGroup) && lane !== REST;
  const sort = useSort({
    lanes: all.map((g) => ({ id: g.id, ids: g.id === REST ? rest : inGroup(g.id) })),
    name,
    laneName: groups ? title : undefined,
    takes,
    upright: true,
    disabled: !reorder,
    onMove: (move, lanes) => onRowsChange(arrangeRows(rows, lanes, rowId, setGroup, groupOf), move),
  });
  /** The groups stand under each other: up and down go on into the next one. */
  const grip = (id: string) => {
    const own = sort.grip(id);
    const cross = (way: string) => {
      const at = placeOf(sort.lanes, id);
      if (!at || (way !== "up" && way !== "down")) return false;
      const i = sort.lanes.findIndex((l) => l.id === at.lane);
      const edge =
        way === "up" ? at.index === 0 : at.index === (sort.lanes[i]?.ids.length ?? 0) - 1;
      const from = placeOf(
        all.map((g) => ({ id: g.id, ids: g.id === REST ? rest : inGroup(g.id) })),
        id,
      )?.lane;
      const others = way === "up" ? sort.lanes.slice(0, i).reverse() : sort.lanes.slice(i + 1);
      if (!edge || !others.some((l) => l.id === from || takes(l.id))) return false;
      if (!own.held) own.onAct("activate");
      own.onAct(way === "up" ? "left" : "right");
      own.onAct(way === "up" ? "last" : "first");
      if (!own.held) own.onAct("activate");
      return true;
    };
    return {
      ...own,
      onAct: (way: string) => {
        if (own.disabled || !cross(way)) own.onAct(way);
      },
      onKey: (e: Parameters<typeof own.onKey>[0]) => {
        const way = e.key === "ArrowUp" ? "up" : e.key === "ArrowDown" ? "down" : "";
        if (own.held && way && cross(way)) e.preventDefault();
        else own.onKey(e);
      },
    };
  };

  // Pages count rows, not the lines of the groups.
  const order = sort.lanes.flatMap((l) => l.ids);
  const [page, setPage] = React.useState(1);
  const pages = size ? Math.max(1, Math.ceil(order.length / size)) : 1;
  const heldAt = sort.by === "key" && sort.held !== null ? order.indexOf(sort.held) : -1;
  const now = size && heldAt >= 0 ? Math.floor(heldAt / size) + 1 : Math.min(page, pages);
  if (now !== page) setPage(now);
  const shown = new Set(size ? order.slice((now - 1) * size, now * size) : order);
  // A row that is carried stays drawn, or its grip would be gone from under the finger.
  if (sort.held !== null) shown.add(sort.held);
  const before = (lane: string) =>
    sort.lanes
      .slice(
        0,
        sort.lanes.findIndex((l) => l.id === lane),
      )
      .reduce((n, l) => n + l.ids.length, 0);

  const change = (id: string, set: (row: Row) => Row) =>
    onRowsChange(rows.map((r) => (rowId(r) === id ? set(r) : r)));
  // Every page gets the same columns, so nothing jumps from page to page.
  const widths = columns.map((c, i) => {
    let most = wordsWidth(c.head, t.size.fsSmall);
    for (const r of rows)
      most = Math.max(most, Math.min(220, wordsWidth(String(c.value(r)), t.size.fsControl)) + 16);
    return Math.max(most, 56) + (i === 0 && reorder ? TOUCH : 0);
  });
  const words = letters(t, { size: t.size.fsControl });

  return (
    <View
      {...sort.root}
      collapsable={false}
      style={[{ alignSelf: "stretch", minWidth: 0, minHeight: 0 }, style]}
    >
      <Table label={label} style={boxStyle} stickFirst>
        <TableHead>
          <TableRow>
            {columns.map((c, i) => (
              <TableHeader key={c.id} align={c.align} width={widths[i]}>
                {c.head}
              </TableHeader>
            ))}
          </TableRow>
        </TableHead>
        {sort.lanes.map((lane) => {
          const ids = lane.ids.filter((id) => shown.has(id));
          const emptyHere =
            lane.ids.length === 0 &&
            (!size || Math.min(pages, Math.floor(before(lane.id) / size) + 1) === now);
          if (!ids.length && !emptyHere) return null;
          return (
            <View key={lane.id} {...sort.lane(lane.id)}>
              <TableBody>
                {groups ? (
                  <View
                    key="title"
                    accessible
                    accessibilityRole="header"
                    style={{
                      paddingHorizontal: t.boxPad || t.size.padCell,
                      paddingVertical: 6,
                      borderBottomWidth: 1,
                      borderColor: t.colors.border,
                      backgroundColor: t.colors.muted,
                    }}
                  >
                    <Text style={letters(t, { size: t.size.fsSmall, weight: "600" })}>
                      {title(lane.id)}{" "}
                      <Text style={{ fontWeight: "400", color: t.colors.mutedForeground }}>
                        ({lane.ids.length})
                      </Text>
                    </Text>
                  </View>
                ) : null}
                {ids.map((id) => {
                  const row = byId.get(id);
                  if (row === undefined) return null;
                  const mark = sort.mark?.id === id ? sort.mark.side : null;
                  const held = sort.held === id;
                  return (
                    <View key={id} {...sort.item(id)}>
                      <TableRow
                        style={[
                          { backgroundColor: t.colors.card },
                          held && sort.by === "pointer" && { opacity: 0.35 },
                          held &&
                            sort.by === "key" && {
                              outlineWidth: 2,
                              outlineOffset: -2,
                              outlineColor: t.colors.ring,
                              outlineStyle: "solid",
                            },
                        ]}
                      >
                        {columns.map((c, i) => {
                          const set = c.set;
                          const plain = c.cell?.(row) ?? c.value(row);
                          const drawn =
                            typeof plain === "object" ? (
                              plain
                            ) : (
                              <Text numberOfLines={1} style={words}>
                                {plain}
                              </Text>
                            );
                          const content = set ? (
                            <EditCell
                              label={`${c.head} of ${name(id)}`}
                              value={c.value(row)}
                              type={c.type}
                              align={c.align}
                              onCommit={(v) => change(id, (r) => set(r, v))}
                            >
                              {drawn}
                            </EditCell>
                          ) : (
                            drawn
                          );
                          return (
                            <TableCell key={c.id} align={c.align} width={widths[i]}>
                              {i === 0 && reorder ? (
                                <View
                                  style={{
                                    flexDirection: "row",
                                    alignItems: "center",
                                    alignSelf: "stretch",
                                    gap: 2,
                                    marginStart: -8,
                                  }}
                                >
                                  <Grip {...grip(id)} />
                                  <View style={{ flex: 1, minWidth: 0 }}>{content}</View>
                                </View>
                              ) : (
                                <View style={{ alignSelf: "stretch" }}>{content}</View>
                              )}
                            </TableCell>
                          );
                        })}
                      </TableRow>
                      {mark && (
                        <View
                          testID="sort-line"
                          pointerEvents="none"
                          style={{
                            position: "absolute",
                            start: 0,
                            end: 0,
                            height: 3,
                            backgroundColor: t.colors.primary,
                            ...(mark === "before" ? { top: -1 } : { bottom: -1 }),
                          }}
                        />
                      )}
                    </View>
                  );
                })}
                {lane.ids.length === 0 ? (
                  <View
                    key="none"
                    style={{
                      minHeight: t.size.hRow,
                      justifyContent: "center",
                      paddingHorizontal: t.boxPad || t.size.padCell,
                      borderBottomWidth: look.rowLine,
                      borderColor: t.colors.border,
                    }}
                  >
                    <Text style={letters(t, { size: t.size.fsSmall, ink: "mutedForeground" })}>
                      No rows
                    </Text>
                  </View>
                ) : null}
              </TableBody>
            </View>
          );
        })}
      </Table>
      {size !== undefined && order.length > size && (
        <Pagination
          page={now}
          total={order.length}
          size={size}
          onPageChange={setPage}
          style={{
            borderTopWidth: 1,
            borderColor: t.colors.border,
            paddingHorizontal: t.boxPad,
            paddingVertical: 10,
          }}
        />
      )}
      {sort.ghost && sort.held !== null && (
        <View
          pointerEvents="none"
          aria-hidden
          importantForAccessibility="no-hide-descendants"
          style={[
            sort.ghost,
            {
              position: "absolute",
              justifyContent: "center",
              paddingStart: TOUCH,
              borderRadius: t.radius.item,
              borderWidth: 1,
              borderColor: t.colors.border,
              backgroundColor: t.colors.card,
              boxShadow: t.shadow.pop,
            },
          ]}
        >
          <Text numberOfLines={1} style={words}>
            {name(sort.held)}
          </Text>
        </View>
      )}
      {sort.announcer}
    </View>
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
  const t = useTheme();
  const [draft, setDraft] = React.useState<string | null>(null);
  const open = React.useRef(false);
  const back = React.useRef(false);
  const button = React.useRef<React.ComponentRef<typeof View>>(null);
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
  React.useEffect(() => {
    if (draft !== null || !back.current) return;
    back.current = false;
    if (Platform.OS === "web") (button.current as unknown as HTMLElement | null)?.focus();
  }, [draft]);
  const toEnd = align === "end";
  const side = toEnd ? (t.rtl ? "left" : "right") : t.rtl ? "right" : "left";
  const height = Math.max(t.size.hSm, 28);
  return (
    <View>
      <Press
        {...({ ref: button } as object)}
        accessibilityRole="button"
        accessibilityLabel={`Edit ${label}: ${value}`}
        height={height}
        shifts={false}
        onPress={() => {
          open.current = true;
          setDraft(String(value));
        }}
        look={{ borderColor: t.colors.input }}
        style={{
          minHeight: height,
          justifyContent: "center",
          alignItems: toEnd ? "flex-end" : "flex-start",
          paddingHorizontal: 6,
          borderRadius: t.radius.item,
          borderWidth: 1,
          borderColor: "transparent",
          opacity: draft === null ? 1 : 0,
        }}
      >
        {children}
      </Press>
      {draft !== null && (
        <TextInput
          autoFocus
          selectTextOnFocus
          accessibilityLabel={label}
          {...web({ "aria-invalid": wrong || undefined })}
          inputMode={type === "number" ? "decimal" : "text"}
          submitBehavior="submit"
          selectionColor={t.colors.primary}
          cursorColor={t.colors.primary}
          keyboardAppearance={t.mode}
          underlineColorAndroid="transparent"
          value={draft}
          onChangeText={setDraft}
          onBlur={() => close(true, false)}
          onSubmitEditing={() => {
            if (!wrong) close(true, true);
          }}
          onKeyPress={(e) => {
            if (e.nativeEvent.key !== "Escape") return;
            e.preventDefault();
            e.stopPropagation();
            close(false, true);
          }}
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            start: 0,
            end: 0,
            minWidth: 0,
            paddingHorizontal: 6,
            paddingVertical: 0,
            borderRadius: t.radius.item,
            borderWidth: 1,
            borderColor: wrong ? t.colors.destructive : t.colors.input,
            backgroundColor: t.colors.card,
            color: t.colors.foreground,
            ...(FONTS.sans ? { fontFamily: FONTS.sans } : null),
            fontSize: 16,
            textAlign: side,
            outlineWidth: 2,
            outlineStyle: "solid",
            outlineColor: wrong ? t.colors.destructive : t.colors.ring,
          }}
        />
      )}
    </View>
  );
}
