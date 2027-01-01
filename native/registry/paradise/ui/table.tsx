import * as React from "react";
import {
  type LayoutChangeEvent,
  Platform,
  ScrollView,
  type StyleProp,
  Text,
  useWindowDimensions,
  View,
  type ViewProps,
  type ViewStyle,
} from "react-native";
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import { dressed, wordsOf } from "@/registry/paradise/lib/children";
import { tableLook } from "@/registry/paradise/lib/data-look";
import { Press } from "@/registry/paradise/lib/press";
import { letters, useTheme, web } from "@/registry/paradise/lib/theme";

type Align = "start" | "center" | "end";
type Need = { col: number; need: number; head?: string };
const Frame = React.createContext<{
  needs: number[];
  heads: string[];
  inset: number;
  put: (id: string, cell: Need) => () => void;
  /** How far it is scrolled sideways, when the first column stays. */
  stick: SharedValue<number> | null;
} | null>(null);
const Section = React.createContext<"head" | "body" | "foot">("body");
const Line = React.createContext({ odd: false, last: false });
const Column = React.createContext({ col: 0, last: true });
const Back = React.createContext<string | undefined>(undefined);

/** A number, a date or a code such as SO-1034: it is read as one piece and never goes on in a second line. */
export function onePiece(node: React.ReactNode): boolean {
  const text = wordsOf(node).trim();
  return /\d/.test(text) && text.length <= (/\s/.test(text) ? 16 : 32);
}
/** About how wide words are, so every row gives a column the same room. */
export const wordsWidth = (text: string, size: number) => Math.ceil(text.length * size * 0.66);

/**
 * The box scrolls, not the page. Give it a height and the head stays. `label` names it for a screen reader. Columns take the
 * room their longest words ask for, and what is left is shared. A table that is wider than the screen scrolls sideways.
 */
export function Table({
  label,
  children,
  inset,
  stickFirst = false,
  busy,
  rows,
  style,
  ...props
}: ViewProps & {
  label: string;
  /** Room before the first and after the last column. The usual is that of a card. */
  inset?: number;
  /** The first column stays while the rest scrolls sideways. Not from right to left. */
  stickFirst?: boolean;
  busy?: boolean;
  /** How many rows there are in all, for a browser, when only a page of them is drawn. */
  rows?: number;
}) {
  const t = useTheme();
  const cells = React.useRef(new Map<string, Need>());
  const [tick, setTick] = React.useState(0);
  const [columns, setColumns] = React.useState<{ needs: number[]; heads: string[] }>({
    needs: [],
    heads: [],
  });
  const put = React.useCallback((id: string, cell: Need) => {
    cells.current.set(id, cell);
    setTick((n) => n + 1);
    return () => {
      cells.current.delete(id);
      setTick((n) => n + 1);
    };
  }, []);
  React.useEffect(() => {
    const needs: number[] = [];
    const heads: string[] = [];
    for (const c of cells.current.values()) {
      needs[c.col] = Math.max(needs[c.col] ?? 0, c.need);
      if (c.head) heads[c.col] = c.head;
    }
    setColumns((now) =>
      String(now.needs) === String(needs) && String(now.heads) === String(heads)
        ? now
        : { needs, heads },
    );
  }, [tick]);
  const [wide, setWide] = React.useState(0);
  const x = useSharedValue(0);
  const total = columns.needs.reduce((n, w) => n + (w ?? 0), 0);
  const all = React.Children.toArray(children) as React.ReactElement[];
  const head = all.filter((c) => c.type === TableHead);
  const caption = all.filter((c) => c.type === TableCaption);
  const rest = all.filter((c) => c.type !== TableHead && c.type !== TableCaption);
  const value = React.useMemo(
    () => ({
      ...columns,
      inset: inset ?? t.boxPad,
      put,
      stick: stickFirst && !t.rtl ? x : null,
    }),
    [columns, inset, t.boxPad, put, stickFirst, t.rtl, x],
  );
  return (
    <Frame value={value}>
      <View
        accessibilityLabel={label}
        aria-busy={busy || undefined}
        onLayout={(e: LayoutChangeEvent) => setWide(e.nativeEvent.layout.width)}
        style={[{ alignSelf: "stretch", minWidth: 0, minHeight: 0, flexShrink: 1 }, style]}
        {...props}
      >
        <ScrollView
          horizontal
          bounces={false}
          nestedScrollEnabled
          keyboardShouldPersistTaps="handled"
          scrollEventThrottle={16}
          onScroll={stickFirst ? (e) => x.set(e.nativeEvent.contentOffset.x) : undefined}
          contentContainerStyle={{ flexGrow: 1 }}
          style={{ flexGrow: 0, flexShrink: 1 }}
          // A box that scrolls has to be reachable with the keys.
          {...web({ tabIndex: 0, "aria-label": label })}
        >
          <View
            role="table"
            accessibilityLabel={label}
            {...web({ "aria-rowcount": rows === undefined ? undefined : rows + 1 })}
            style={{
              flexGrow: 1,
              width: wide ? Math.max(wide, total) : undefined,
              minWidth: total,
            }}
          >
            {head}
            <ScrollView
              bounces={false}
              nestedScrollEnabled
              keyboardShouldPersistTaps="handled"
              style={{ flexGrow: 0, flexShrink: 1 }}
            >
              {rest}
            </ScrollView>
          </View>
        </ScrollView>
        {caption}
      </View>
    </Frame>
  );
}
function useFrame() {
  const c = React.use(Frame);
  if (!c) throw new Error("This belongs inside a Table");
  return c;
}
export function TableHead({ children, style }: ViewProps) {
  return (
    <Section value="head">
      <View role="rowgroup" style={style}>
        {children}
      </View>
    </Section>
  );
}
export function TableBody({ children, style, ...props }: ViewProps) {
  const rows = React.Children.toArray(children) as React.ReactElement[];
  return (
    <View role="rowgroup" style={style} {...props}>
      {rows.map((row, i) => (
        <Line key={row.key} value={{ odd: i % 2 === 1, last: i === rows.length - 1 }}>
          {row}
        </Line>
      ))}
    </View>
  );
}
export function TableFooter({ children, style }: ViewProps) {
  return (
    <Section value="foot">
      <View role="rowgroup" style={style}>
        {children}
      </View>
    </Section>
  );
}
export function TableRow({
  selected = false,
  onPress,
  children,
  style,
  ...props
}: ViewProps & {
  selected?: boolean;
  /** A press on the row. A screen reader needs the same thing on a button in the row. */
  onPress?: () => void;
}) {
  const t = useTheme();
  const look = tableLook(t);
  const section = React.use(Section);
  const line = React.use(Line);
  const cells = React.Children.toArray(children) as React.ReactElement[];
  const back =
    section === "head"
      ? look.headBack
      : selected
        ? look.chosenBack
        : section === "body" && line.odd
          ? look.stripeBack
          : undefined;
  const draw: StyleProp<ViewStyle> = [
    {
      flexDirection: "row",
      alignItems: "stretch",
      backgroundColor: back ?? "transparent",
      borderBottomWidth:
        section === "head" ? look.rowLine : section === "foot" || line.last ? 0 : 1,
      borderTopWidth: section === "foot" ? 1 : 0,
      borderColor: t.colors.border,
    },
    style,
  ];
  const inside = (
    // What stays in place at the side needs a ground of its own.
    <Back value={selected ? t.colors.accent : section === "head" ? look.headBack : t.colors.card}>
      {cells.map((cell, i) => (
        <Column key={cell.key} value={{ col: i, last: i === cells.length - 1 }}>
          {cell}
        </Column>
      ))}
    </Back>
  );
  return onPress ? (
    <Press
      accessible={false}
      {...web({ tabIndex: -1 })}
      role="row"
      shifts={false}
      height={t.size.hRow}
      onPress={onPress}
      look={{ backgroundColor: t.colors.accent }}
      aria-selected={selected}
      style={draw}
      {...props}
    >
      {inside}
    </Press>
  ) : (
    <View role="row" aria-selected={selected || undefined} style={draw} {...props}>
      {inside}
    </View>
  );
}
type CellProps = ViewProps & {
  align?: Align;
  /** The least room its words get, when the table can not tell from them. */
  width?: number;
};
const SIDE = { start: "flex-start", center: "center", end: "flex-end" } as const;
/** Room of a cell, the same share in every row. */
function useCell(width: number, head?: string) {
  const t = useTheme();
  const look = tableLook(t);
  const frame = useFrame();
  const { col, last } = React.use(Column);
  const id = React.useId();
  const start = col === 0 ? frame.inset : t.size.padCell;
  const end = last ? frame.inset : t.size.padCell;
  const need = Math.ceil(width + start + end + (last ? 0 : look.cellLine));
  const { put } = frame;
  React.useEffect(() => put(id, { col, need, head }), [put, id, col, need, head]);
  const known = frame.needs[col];
  const stick = col === 0 ? frame.stick : null;
  const slide = useAnimatedStyle(() => ({
    transform: [{ translateX: stick ? Math.max(0, stick.get()) : 0 }],
  }));
  const ground = React.use(Back);
  const style: ViewStyle = {
    flexGrow: known ?? 1,
    flexShrink: 0,
    flexBasis: known ?? 0,
    minWidth: 0,
    justifyContent: "center",
    paddingStart: start,
    paddingEnd: end,
    borderEndWidth: last ? 0 : look.cellLine,
    borderColor: t.colors.border,
    ...(stick && { zIndex: 1, backgroundColor: ground, borderEndWidth: 1 }),
  };
  return { style: [style, stick && slide], col, heads: frame.heads };
}
export function TableHeader({
  align = "start",
  width,
  children,
  style,
  sorted,
  onSort,
  ...props
}: CellProps & {
  /** Which way the column is sorted now. */
  sorted?: "ascending" | "descending" | "none";
  onSort?: () => void;
  /** Beside the words of a column that sorts. */
  children?: React.ReactNode;
}) {
  const t = useTheme();
  const look = tableLook(t);
  const scale = useWindowDimensions().fontScale || 1;
  const said = wordsOf(children);
  const text = {
    ...letters(t, { size: t.size.fsSmall, weight: "600" }),
    color: look.headInk,
  };
  const need = width ?? (said ? wordsWidth(said, t.size.fsSmall * scale) + (onSort ? 20 : 0) : 24);
  const cell = useCell(Math.max(need, 24), said || undefined);
  const inside = dressed(children, {
    color: look.headInk,
    size: 16,
    text,
    props: { numberOfLines: 1 },
  });
  const row: ViewStyle = {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: SIDE[align],
    gap: 4,
  };
  const height = Math.round(t.size.hRow * 0.88);
  return (
    <Animated.View
      role="columnheader"
      {...web({ "aria-sort": sorted })}
      style={[cell.style, { minHeight: height }, style]}
      {...props}
    >
      {onSort ? (
        <Press
          accessibilityRole="button"
          accessibilityLabel={`Sort by ${said}`}
          accessibilityHint={sorted && sorted !== "none" ? `Sorted ${sorted}` : undefined}
          height={height}
          haptic="tick"
          shifts={false}
          onPress={onSort}
          look={{ opacity: 0.6 }}
          style={[row, { minHeight: height, borderRadius: t.radius.item }]}
        >
          {inside}
        </Press>
      ) : (
        <View style={row}>{inside}</View>
      )}
    </Animated.View>
  );
}
export function TableCell({
  align = "start",
  width,
  children,
  style,
  ...props
}: CellProps & { children?: React.ReactNode }) {
  const t = useTheme();
  const scale = useWindowDimensions().fontScale || 1;
  const section = React.use(Section);
  const said = wordsOf(children);
  const whole = onePiece(children);
  const size = t.size.fsControl;
  const plain = React.Children.toArray(children).every((c) => typeof c !== "object");
  // Long words go on in a second line. A badge or the like needs room round its words.
  const need =
    width ??
    (said
      ? Math.min(whole ? 320 : 220, wordsWidth(said, size * scale)) + (plain ? 0 : 20)
      : React.Children.count(children)
        ? 24
        : 0);
  const cell = useCell(need);
  const head = cell.heads[cell.col];
  const text = letters(t, { size, weight: section === "foot" ? "600" : "400" });
  return (
    <Animated.View
      role="cell"
      style={[
        cell.style,
        { minHeight: t.size.hRow, paddingVertical: 4, alignItems: SIDE[align] },
        style,
      ]}
      {...props}
    >
      {plain ? (
        <Text
          numberOfLines={whole ? 1 : undefined}
          // A phone has no tables for its screen reader, so the name of the column goes with the words.
          accessibilityLabel={
            Platform.OS !== "web" && head && said && section !== "head"
              ? `${head}: ${said}`
              : undefined
          }
          style={[text, { textAlign: align === "end" ? (t.rtl ? "left" : "right") : undefined }]}
        >
          {children}
        </Text>
      ) : (
        children
      )}
    </Animated.View>
  );
}
export function TableCaption({ children }: { children: React.ReactNode }) {
  const t = useTheme();
  return (
    <Text
      style={[
        letters(t, { size: t.size.fsSmall, ink: "mutedForeground" }),
        { paddingVertical: 12, textAlign: "center" },
      ]}
    >
      {children}
    </Text>
  );
}
