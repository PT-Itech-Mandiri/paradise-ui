import * as React from "react";
import { type StyleProp, View, type ViewStyle } from "react-native";
import Animated, { LinearTransition } from "react-native-reanimated";
import { Grip, type Move, useSort } from "@/registry/paradise/lib/sort";
import { TOUCH, useTheme, web } from "@/registry/paradise/lib/theme";

export type { Move };
export type BentoItem = {
  id: string;
  /** What it is called when it is moved. */
  name: string;
  /** Columns it takes of four. Narrower boxes give it what they have. */
  cols?: 1 | 2 | 4;
  rows?: 1 | 2;
};
const ROW = 128;
/** Where each tile lies, in the order of the items: along a row, and on to the next where it no longer fits. */
export function placeTiles(items: readonly BentoItem[], columns: number) {
  const taken = new Set<string>();
  let [row, col] = [0, 0];
  return items.map((item) => {
    const wide = Math.min(item.cols ?? 1, columns);
    const high = item.rows ?? 1;
    const free = () => {
      if (col + wide > columns) return false;
      for (let r = 0; r < high; r++)
        for (let c = 0; c < wide; c++) if (taken.has(`${row + r},${col + c}`)) return false;
      return true;
    };
    while (!free()) {
      col += 1;
      if (col >= columns) [row, col] = [row + 1, 0];
    }
    for (let r = 0; r < high; r++)
      for (let c = 0; c < wide; c++) taken.add(`${row + r},${col + c}`);
    const at = { id: item.id, row, col, wide, high };
    col += wide;
    return at;
  });
}

/**
 * Tiles of different sizes in a grid that follows the room it is given: one column, two, then four. With `onItemsChange`
 * the tiles can be put in another order, by their grip, or with the keys and a screen reader.
 */
export function Bento<Item extends BentoItem>({
  label,
  items,
  onItemsChange,
  children,
  style,
}: {
  label: string;
  items: readonly Item[];
  onItemsChange?: (items: Item[], move: Move) => void;
  children: (item: Item) => React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const byId = new Map(items.map((i) => [i.id, i]));
  const [wide, setWide] = React.useState(0);
  const [tall, setTall] = React.useState<Record<string, number>>({});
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
  const shown = ids.flatMap((id) => {
    const item = byId.get(id);
    return item ? [item] : [];
  });
  const columns = wide >= 768 ? 4 : wide >= 448 ? 2 : 1;
  const gap = t.size.gapBox;
  const tiles = placeTiles(shown, columns);
  const column = (wide - gap * (columns - 1)) / columns;
  // Every row is as high as the highest thing in it needs, and no lower than a tile.
  const rows: number[] = [];
  for (const p of tiles)
    for (let r = p.row; r < p.row + p.high; r++)
      rows[r] = Math.max(rows[r] ?? ROW, ((tall[p.id] ?? 0) - gap * (p.high - 1)) / p.high);
  const top = (row: number) => rows.slice(0, row).reduce((sum, h) => sum + h + gap, 0);
  const pad = { paddingHorizontal: t.boxPad, paddingVertical: t.size.padBox };
  return (
    <View {...sort.root} collapsable={false} style={[{ alignSelf: "stretch" }, style]}>
      <View
        {...sort.lane("grid")}
        accessibilityLabel={label}
        accessibilityRole="list"
        onLayout={(e) => setWide(e.nativeEvent.layout.width)}
        style={{ height: Math.max(0, top(rows.length) - gap) }}
      >
        {wide > 0 &&
          tiles.map((p, i) => {
            const item = shown[i]!;
            const over = sort.mark?.id === p.id;
            const ringed = over || (sort.by === "key" && sort.held === p.id);
            return (
              <Animated.View
                key={p.id}
                layout={t.still ? undefined : LinearTransition.duration(t.time.pop)}
                style={{
                  position: "absolute",
                  start: p.col * (column + gap),
                  top: top(p.row),
                  width: column * p.wide + gap * (p.wide - 1),
                  height: top(p.row + p.high) - top(p.row) - gap,
                }}
              >
                <View
                  {...sort.item(p.id)}
                  {...web({ role: "listitem" })}
                  style={{
                    flex: 1,
                    overflow: "hidden",
                    borderRadius: t.radius.box,
                    ...t.line.box,
                    borderStyle: "solid",
                    borderColor: t.colors.edge,
                    backgroundColor: t.colors.card,
                    boxShadow: t.shadow.box,
                    opacity: sort.by === "pointer" && sort.held === p.id ? 0.35 : 1,
                    outlineWidth: ringed ? 2 : 0,
                    outlineOffset: 1,
                    outlineColor: over ? t.colors.primary : t.colors.ring,
                    outlineStyle: "solid",
                  }}
                >
                  <View
                    onLayout={(e) => {
                      const height = Math.ceil(e.nativeEvent.layout.height);
                      setTall((all) => (all[p.id] === height ? all : { ...all, [p.id]: height }));
                    }}
                    style={[pad, onItemsChange && { paddingEnd: TOUCH }]}
                  >
                    {children(item)}
                  </View>
                  {onItemsChange && (
                    <View style={{ position: "absolute", top: 2, end: 2 }}>
                      <Grip {...sort.grip(p.id)} />
                    </View>
                  )}
                </View>
              </Animated.View>
            );
          })}
      </View>
      {sort.ghost && sort.held !== null && byId.has(sort.held) && (
        <View
          pointerEvents="none"
          aria-hidden
          importantForAccessibility="no-hide-descendants"
          style={[
            sort.ghost,
            pad,
            {
              position: "absolute",
              overflow: "hidden",
              borderRadius: t.radius.box,
              ...t.line.box,
              borderColor: t.colors.edge,
              backgroundColor: t.colors.card,
              boxShadow: t.shadow.pop,
              opacity: 0.9,
            },
          ]}
        >
          {children(byId.get(sort.held)!)}
        </View>
      )}
      {sort.announcer}
    </View>
  );
}
