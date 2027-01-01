import * as React from "react";
import { type StyleProp, View, type ViewStyle } from "react-native";
import Animated, { LinearTransition } from "react-native-reanimated";
import { dressed } from "@/registry/paradise/lib/children";
import { Grip, type Move, useSort } from "@/registry/paradise/lib/sort";
import { letters, useTheme, web } from "@/registry/paradise/lib/theme";
import { Pagination } from "@/registry/paradise/ui/pagination";

export type { Move };
/** How long a finger has to wait past the end of a page before it turns. */
const DWELL = 600;
/**
 * Lines that are put in order: drag one by its grip, or pick it up with space or a screen reader and move it with the arrows.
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
  style,
}: {
  label: string;
  items: readonly Item[];
  itemId: (item: Item) => string;
  itemName: (item: Item) => string;
  onItemsChange: (items: Item[], move: Move) => void;
  children: (item: Item) => React.ReactNode;
  size?: number;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const byId = new Map(items.map((i) => [itemId(i), i]));
  const [page, setPage] = React.useState(1);
  const box = React.useRef<React.ComponentRef<typeof View>>(null);
  const edges = React.useRef({ top: 0, bottom: 0 });
  const turn = React.useRef<{ by: number; timer: ReturnType<typeof setTimeout> } | null>(null);
  const stop = () => {
    if (turn.current) clearTimeout(turn.current.timer);
    turn.current = null;
  };
  React.useEffect(() => stop, []);
  const pages = size ? Math.max(1, Math.ceil(items.length / size)) : 1;
  const sort = useSort({
    lanes: [{ id: "list", ids: [...byId.keys()] }],
    upright: true,
    name: (id) => {
      const item = byId.get(id);
      return item ? itemName(item) : id;
    },
    disabled,
    onDrag: (_, y) => {
      const { top, bottom } = edges.current;
      const by = y > bottom ? 1 : y < top ? -1 : 0;
      if (turn.current?.by === by) return;
      stop();
      if (!by || !size) return;
      turn.current = {
        by,
        timer: setTimeout(() => {
          turn.current = null;
          setPage((p) => Math.max(1, Math.min(pages, p + by)));
        }, DWELL),
      };
    },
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
  const heldAt = sort.by === "key" && sort.held !== null ? ids.indexOf(sort.held) : -1;
  const now = size && heldAt >= 0 ? Math.floor(heldAt / size) + 1 : Math.min(page, pages);
  if (now !== page) setPage(now);
  if (sort.by !== "pointer") stop();
  const shown = size ? ids.slice((now - 1) * size, now * size) : ids;
  // A line that is carried stays drawn on another page too, or its grip would be gone from under the finger.
  const away = sort.by === "pointer" && sort.held !== null && !shown.includes(sort.held);
  const text = {
    color: t.colors.cardForeground,
    size: 18,
    text: letters(t, { size: t.size.fsControl, ink: "cardForeground" }),
  };
  const row = (id: string, hidden?: boolean) => {
    const item = byId.get(id);
    if (item === undefined) return null;
    const line = sort.mark?.id === id ? sort.mark.side : null;
    return (
      <Animated.View
        key={id}
        layout={t.still ? undefined : LinearTransition.duration(t.time.pop)}
        style={hidden ? { position: "absolute", opacity: 0, start: 0, end: 0 } : null}
      >
        <View
          {...sort.item(id)}
          {...web({ role: "listitem" })}
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 4,
            paddingVertical: 2,
            paddingStart: 2,
            paddingEnd: 12,
            borderRadius: Math.min(t.radius.control, 14),
            borderWidth: 1,
            borderColor: t.colors.border,
            backgroundColor: t.colors.card,
            opacity: sort.by === "pointer" && sort.held === id ? 0.35 : 1,
            outlineWidth: sort.by === "key" && sort.held === id ? 2 : 0,
            outlineOffset: 1,
            outlineColor: t.colors.ring,
            outlineStyle: "solid",
          }}
        >
          <Grip {...sort.grip(id)} />
          <View style={{ flex: 1, minWidth: 0 }}>{dressed(children(item), text)}</View>
        </View>
        {line && (
          <View
            testID="sort-line"
            pointerEvents="none"
            style={{
              position: "absolute",
              start: 0,
              end: 0,
              height: 3,
              borderRadius: 2,
              backgroundColor: t.colors.primary,
              ...(line === "before" ? { top: -5 } : { bottom: -5 }),
            }}
          />
        )}
      </Animated.View>
    );
  };
  return (
    <View {...sort.root} collapsable={false} style={[{ alignSelf: "stretch", gap: 12 }, style]}>
      <View
        ref={box}
        collapsable={false}
        accessibilityLabel={label}
        accessibilityRole="list"
        onLayout={() =>
          box.current?.measureInWindow((_, y, __, height) => {
            edges.current = { top: y, bottom: y + height };
          })
        }
      >
        <View {...sort.lane("list")} style={{ gap: 6 }}>
          {/* One list of children, so the carried line is moved in it and not drawn anew. */}
          {(away ? [...shown, sort.held!] : shown).map((id) => row(id, !shown.includes(id)))}
        </View>
      </View>
      {size !== undefined && ids.length > size && (
        <Pagination page={now} total={ids.length} size={size} onPageChange={setPage} />
      )}
      {sort.ghost && sort.held !== null && byId.has(sort.held) && (
        <View
          pointerEvents="none"
          aria-hidden
          importantForAccessibility="no-hide-descendants"
          style={[
            sort.ghost,
            {
              position: "absolute",
              flexDirection: "row",
              alignItems: "center",
              paddingStart: 50,
              paddingEnd: 12,
              borderRadius: Math.min(t.radius.control, 14),
              borderWidth: 1,
              borderColor: t.colors.border,
              backgroundColor: t.colors.card,
              boxShadow: t.shadow.pop,
            },
          ]}
        >
          <View style={{ flex: 1, minWidth: 0 }}>
            {dressed(children(byId.get(sort.held)!), text)}
          </View>
        </View>
      )}
      {sort.announcer}
    </View>
  );
}
