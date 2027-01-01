import * as React from "react";
import { ScrollView, type StyleProp, Text, View, type ViewStyle } from "react-native";
import Animated, { LinearTransition } from "react-native-reanimated";
import { dressed } from "@/registry/paradise/lib/children";
import { Grip, type Move, useSort } from "@/registry/paradise/lib/sort";
import { letters, useTheme, web } from "@/registry/paradise/lib/theme";

export type { Move };
export type KanbanColumn<Card> = {
  id: string;
  title: string;
  /** The most cards it takes. A full column refuses another one. */
  limit?: number;
  cards: readonly Card[];
};
const GAP = 12;
/** How near the side of the board a finger takes it along. */
const EDGE = 40;

/**
 * Columns of cards. Cards move within a column and between columns by their grip, or with the keys and a screen reader: space
 * picks up, up and down move, left and right change the column, escape puts it back.
 */
export function Kanban<Card extends { id: string }>({
  label,
  columns,
  onColumnsChange,
  cardName,
  children,
  empty = "No cards",
  disabled,
  style,
}: {
  label: string;
  columns: readonly KanbanColumn<Card>[];
  onColumnsChange: (columns: KanbanColumn<Card>[], move: Move) => void;
  cardName: (card: Card) => string;
  children: (card: Card) => React.ReactNode;
  empty?: React.ReactNode;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const byId = new Map(columns.flatMap((c) => c.cards.map((card) => [card.id, card] as const)));
  const column = (id: string) => columns.find((c) => c.id === id);
  const [wide, setWide] = React.useState(0);
  const board = React.useRef<React.ComponentRef<typeof ScrollView>>(null);
  const port = React.useRef<React.ComponentRef<typeof View>>(null);
  const edges = React.useRef({ left: 0, right: 0 });
  const scrolled = React.useRef(0);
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
    onDrag: (x) => {
      const { left, right } = edges.current;
      const by = x > right - EDGE ? 12 : x < left + EDGE ? -12 : 0;
      if (!by) return;
      scrolled.current = Math.max(0, scrolled.current + (t.rtl ? -by : by));
      board.current?.scrollTo({ x: scrolled.current, animated: false });
    },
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
  const fit = (wide - GAP * (columns.length - 1)) / Math.max(1, columns.length);
  const width = !wide ? 240 : fit >= 208 ? fit : Math.min(256, wide * 0.82);
  const text = {
    color: t.colors.cardForeground,
    size: 18,
    text: letters(t, { size: t.size.fsControl, ink: "cardForeground" }),
  };
  const small = letters(t, { size: t.size.fsSmall, ink: "mutedForeground" });
  const look: ViewStyle = {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 4,
    paddingStart: 12,
    paddingEnd: 2,
    borderRadius: Math.min(t.radius.control, 14),
    borderWidth: 1,
    borderColor: t.colors.border,
    backgroundColor: t.colors.card,
  };
  const line = (
    <View
      testID="sort-line"
      style={{ height: 3, borderRadius: 2, backgroundColor: t.colors.primary }}
    />
  );
  const held = sort.held === null ? undefined : byId.get(sort.held);
  return (
    <View {...sort.root} collapsable={false} style={[{ alignSelf: "stretch" }, style]}>
      {/* The board scrolls sideways in itself, never the page. */}
      <View
        ref={port}
        collapsable={false}
        accessibilityLabel={label}
        {...web({ role: "region" })}
        onLayout={(e) => {
          setWide(e.nativeEvent.layout.width);
          port.current?.measureInWindow((x, _, w) => (edges.current = { left: x, right: x + w }));
        }}
      >
        <ScrollView
          ref={board}
          horizontal
          onScroll={(e) => (scrolled.current = e.nativeEvent.contentOffset.x)}
          onScrollEndDrag={sort.measureAll}
          onMomentumScrollEnd={sort.measureAll}
          scrollEventThrottle={32}
          contentContainerStyle={{ gap: GAP, padding: 2, paddingBottom: 8, minWidth: "100%" }}
        >
          {columns.map((c) => {
            const ids = sort.lanes.find((l) => l.id === c.id)?.ids ?? [];
            const full = c.limit !== undefined && ids.length >= c.limit;
            const mark = sort.mark?.lane === c.id ? sort.mark : null;
            return (
              <View
                key={c.id}
                {...sort.lane(c.id)}
                style={{
                  width,
                  gap: 8,
                  padding: 8,
                  borderRadius: t.radius.box,
                  borderWidth: 1,
                  borderColor: mark ? t.colors.primary : t.colors.border,
                  backgroundColor: t.colors.muted,
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 8,
                    paddingHorizontal: 4,
                  }}
                >
                  <Text
                    numberOfLines={1}
                    accessibilityRole="header"
                    style={[
                      letters(t, { size: t.size.fsControl, weight: "600" }),
                      { flexShrink: 1 },
                    ]}
                  >
                    {c.title}
                  </Text>
                  <View
                    accessible
                    accessibilityLabel={`${ids.length}${c.limit === undefined ? "" : ` of ${c.limit}`} cards${full ? ", full" : ""}`}
                    style={{
                      paddingHorizontal: 8,
                      borderRadius: 999,
                      borderWidth: 1,
                      borderColor: full ? t.colors.warning : t.colors.border,
                      backgroundColor: t.colors.card,
                    }}
                  >
                    <Text
                      style={[
                        small,
                        { fontVariant: ["tabular-nums"] },
                        full && { fontWeight: "600", color: t.colors.foreground },
                      ]}
                    >
                      {ids.length}
                      {c.limit !== undefined && ` / ${c.limit}`}
                    </Text>
                  </View>
                </View>
                <ScrollView
                  nestedScrollEnabled
                  accessibilityLabel={c.title}
                  onScrollEndDrag={sort.measureAll}
                  onMomentumScrollEnd={sort.measureAll}
                  style={{ maxHeight: 384 }}
                  contentContainerStyle={{ gap: 8, padding: 2, minHeight: 80, flexGrow: 1 }}
                >
                  {ids.map((id) => {
                    const card = byId.get(id);
                    if (!card) return null;
                    return (
                      <Animated.View
                        key={id}
                        layout={t.still ? undefined : LinearTransition.duration(t.time.pop)}
                        style={{ gap: 4 }}
                      >
                        {mark?.id === id && mark.side === "before" && line}
                        <View
                          {...sort.item(id)}
                          {...web({ role: "listitem" })}
                          style={[
                            look,
                            {
                              opacity: sort.by === "pointer" && sort.held === id ? 0.35 : 1,
                              outlineWidth: sort.by === "key" && sort.held === id ? 2 : 0,
                              outlineOffset: 1,
                              outlineColor: t.colors.ring,
                              outlineStyle: "solid",
                            },
                          ]}
                        >
                          <View style={{ flex: 1, minWidth: 0, paddingVertical: 10 }}>
                            {dressed(children(card), text)}
                          </View>
                          <Grip {...sort.grip(id)} />
                        </View>
                        {mark?.id === id && mark.side === "after" && line}
                      </Animated.View>
                    );
                  })}
                  {ids.length === 0 && (
                    <View
                      style={{
                        flexGrow: 1,
                        minHeight: 64,
                        alignItems: "center",
                        justifyContent: "center",
                        borderRadius: Math.min(t.radius.control, 14),
                        borderWidth: 1,
                        borderStyle: "dashed",
                        borderColor: mark ? t.colors.primary : t.colors.input,
                      }}
                    >
                      {dressed(empty, { color: t.colors.mutedForeground, size: 18, text: small })}
                    </View>
                  )}
                </ScrollView>
              </View>
            );
          })}
        </ScrollView>
      </View>
      {sort.ghost && held && (
        <View
          pointerEvents="none"
          aria-hidden
          importantForAccessibility="no-hide-descendants"
          style={[
            sort.ghost,
            look,
            { position: "absolute", overflow: "hidden", boxShadow: t.shadow.pop, paddingEnd: 48 },
          ]}
        >
          <View style={{ flex: 1, paddingVertical: 10 }}>{dressed(children(held), text)}</View>
        </View>
      )}
      {sort.announcer}
    </View>
  );
}
