import * as React from "react";
import {
  type AccessibilityActionEvent,
  type LayoutChangeEvent,
  View,
  type ViewProps,
} from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import { dressed } from "@/registry/paradise/lib/children";
import { letters, TOUCH, useTheme, web } from "@/registry/paradise/lib/theme";

/** A number is points, as `"120px"` is. `"35%"` and `"35"` are parts of the group. */
export type PanelSize = number | string;
type Limits = { defaultSize?: PanelSize; minSize?: PanelSize; maxSize?: PanelSize };
type Group = {
  across: boolean;
  /** Of the group along the way it is split, in points. */
  total: number;
  sizes: readonly number[];
  least: readonly number[];
  most: readonly number[];
  /** Moves the border after panel `at` by `by` parts of a hundred, counted from `from`. */
  move: (at: number, by: number, from?: readonly number[]) => void;
};
const Context = React.createContext<Group | null>(null);
/** Which panel this is, or the one before this handle. */
const Place = React.createContext(0);
function useGroup() {
  const c = React.use(Context);
  if (!c) throw new Error("This belongs inside a ResizableGroup");
  return c;
}
function part(size: PanelSize | undefined, total: number): number | undefined {
  if (size === undefined) return;
  const n = Number.parseFloat(String(size));
  if (typeof size === "number" || size.endsWith("px"))
    return total > 0 ? (n / total) * 100 : undefined;
  return n;
}
function first(limits: readonly Limits[], total: number) {
  const given = limits.map((l) => part(l.defaultSize, total));
  const taken = given.reduce<number>((a, b) => a + (b ?? 0), 0);
  const open = given.filter((g) => g === undefined).length;
  return given.map((g) => g ?? Math.max(0, 100 - taken) / open);
}
/** Panels whose border can be pulled, with a finger, the mouse or the arrow keys. */
export function ResizableGroup({
  orientation = "horizontal",
  onLayoutChange,
  onLayout,
  style,
  children,
  ...props
}: ViewProps & {
  orientation?: "horizontal" | "vertical";
  onLayoutChange?: (sizes: number[]) => void;
}) {
  const across = orientation === "horizontal";
  const [total, setTotal] = React.useState(0);
  const [moved, setMoved] = React.useState<readonly number[] | null>(null);
  const limits: Limits[] = [];
  let at = 0;
  const placed = React.Children.map(children, (child) => {
    if (!React.isValidElement<Limits>(child)) return child;
    const panel = child.type === ResizablePanel;
    if (panel) limits.push(child.props);
    return <Place value={panel ? at++ : at - 1}>{child}</Place>;
  });
  const sizes = moved?.length === limits.length ? moved : first(limits, total);
  const least = limits.map((l) => part(l.minSize, total) ?? 0);
  const most = limits.map((l) => part(l.maxSize, total) ?? 100);
  const move = (i: number, by: number, from: readonly number[] = sizes) => {
    const a = from[i] ?? 0;
    const pair = a + (from[i + 1] ?? 0);
    const low = Math.max(least[i] ?? 0, pair - (most[i + 1] ?? 100));
    const high = Math.min(most[i] ?? 100, pair - (least[i + 1] ?? 0));
    const now = Math.min(Math.max(a + by, low), high);
    if (now === sizes[i]) return;
    const next = [...from];
    next[i] = now;
    next[i + 1] = pair - now;
    setMoved(next);
    onLayoutChange?.(next);
  };
  return (
    <Context value={{ across, total, sizes, least, most, move }}>
      <View
        onLayout={(e: LayoutChangeEvent) => {
          setTotal(across ? e.nativeEvent.layout.width : e.nativeEvent.layout.height);
          onLayout?.(e);
        }}
        style={[
          { flex: 1, width: "100%", height: "100%", flexDirection: across ? "row" : "column" },
          style,
        ]}
        {...props}
      >
        {placed}
      </View>
    </Context>
  );
}
export function ResizablePanel({
  defaultSize: _d,
  minSize: _min,
  maxSize: _max,
  onResize,
  style,
  children,
  ...props
}: ViewProps & Limits & { onResize?: (size: { asPercentage: number; inPixels: number }) => void }) {
  const t = useTheme();
  const { sizes, total } = useGroup();
  const size = sizes[React.use(Place)] ?? 0;
  const said = React.useRef(onResize);
  said.current = onResize;
  React.useEffect(() => {
    said.current?.({ asPercentage: size, inPixels: (size / 100) * total });
  }, [size, total]);
  return (
    <View
      style={[
        { flexGrow: size, flexShrink: 1, flexBasis: 0, minWidth: 0, minHeight: 0 },
        { overflow: "hidden" },
        style,
      ]}
      {...props}
    >
      {dressed(children, {
        color: t.colors.foreground,
        size: 18,
        text: letters(t, { role: "body" }),
      })}
    </View>
  );
}
/** One press of a key, or of a screen reader. */
const STEP = 5;
export function ResizableHandle({
  label = "Resize",
  disabled = false,
  style,
  ...props
}: ViewProps & { label?: string; disabled?: boolean }) {
  const t = useTheme();
  const { across, total, sizes, least, most, move } = useGroup();
  const at = React.use(Place);
  const [held, setHeld] = React.useState(false);
  const [over, setOver] = React.useState(false);
  const from = React.useRef(sizes);
  // From right to left the panel before the handle grows to the left.
  const sign = across && t.rtl ? -1 : 1;
  const pan = usePanGesture({
    runOnJS: true,
    enabled: !disabled,
    activeOffsetX: across ? [-4, 4] : undefined,
    activeOffsetY: across ? undefined : [-4, 4],
    onActivate: () => {
      from.current = sizes;
      setHeld(true);
    },
    onUpdate: (e) => {
      if (total)
        move(at, ((across ? e.translationX * sign : e.translationY) / total) * 100, from.current);
    },
    onFinalize: () => setHeld(false),
  });
  const now = Math.round(sizes[at] ?? 0);
  const min = Math.round(least[at] ?? 0);
  const max = Math.round(most[at] ?? 100);
  const act = (e: AccessibilityActionEvent) => {
    if (!disabled) move(at, e.nativeEvent.actionName === "increment" ? STEP : -STEP);
  };
  const key = (e: { key: string; preventDefault: () => void }) => {
    const back = across ? "ArrowLeft" : "ArrowUp";
    const on = across ? "ArrowRight" : "ArrowDown";
    const by =
      e.key === back
        ? -STEP * sign
        : e.key === on
          ? STEP * sign
          : e.key === "Home"
            ? -100
            : e.key === "End"
              ? 100
              : 0;
    if (!by || disabled) return;
    e.preventDefault();
    move(at, by);
  };
  const lit = held || over;
  return (
    <GestureDetector gesture={pan} touchAction="none">
      <View
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        accessibilityValue={{ min, max, now }}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={act}
        aria-disabled={disabled || undefined}
        {...web({
          role: "separator",
          tabIndex: disabled ? -1 : 0,
          "aria-orientation": across ? "vertical" : "horizontal",
          "aria-valuenow": now,
          "aria-valuemin": min,
          "aria-valuemax": max,
          onKeyDown: key,
          onFocus: () => setOver(true),
          onBlur: () => setOver(false),
          onPointerEnter: () => setOver(true),
          onPointerLeave: () => setOver(false),
        })}
        // As wide as a finger, and one point of it takes room.
        style={[
          { alignItems: "center", justifyContent: "center", zIndex: 1 },
          across
            ? { width: TOUCH, marginHorizontal: -(TOUCH - 1) / 2, alignSelf: "stretch" }
            : { height: TOUCH, marginVertical: -(TOUCH - 1) / 2, alignSelf: "stretch" },
          web({ cursor: across ? "col-resize" : "row-resize", outlineStyle: "none" }),
          style,
        ]}
        {...props}
      >
        <View
          style={[
            { position: "absolute", backgroundColor: t.colors.border },
            across ? { top: 0, bottom: 0, width: 1 } : { start: 0, end: 0, height: 1 },
          ]}
        />
        <View
          style={{
            width: across ? 4 : 32,
            height: across ? 32 : 4,
            borderRadius: 2,
            backgroundColor: lit ? t.colors.primary : t.colors.input,
          }}
        />
      </View>
    </GestureDetector>
  );
}
