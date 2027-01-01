import * as React from "react";
import {
  Keyboard,
  Platform,
  type StyleProp,
  useWindowDimensions,
  View,
  type ViewProps,
  type ViewStyle,
} from "react-native";
import Animated from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { arrives, Shade, useShown } from "@/registry/paradise/lib/open";
import { Overlay } from "@/registry/paradise/lib/overlay";
import { moves, useTheme, web } from "@/registry/paradise/lib/theme";

export type Box = { x: number; y: number; width: number; height: number };
export type Side = "top" | "bottom" | "left" | "right";
export type Align = "start" | "center" | "end";
type Size = { width: number; height: number };
type Room = Size & { top: number; bottom: number };
const EDGE = 8;
const OTHER = { top: "bottom", bottom: "top", left: "right", right: "left" } as const;

/** Where something on the screen is, if it can be asked. */
export function boxOf(node: unknown): Box | undefined {
  const box = (node as { getBoundingClientRect?: () => Box } | null)?.getBoundingClientRect?.();
  return box && { x: box.x, y: box.y, width: box.width, height: box.height };
}
/** Beside `at`, on the asked side if there is room, else on the other one, and never outside the window. */
export function place(
  at: Box,
  size: Size,
  room: Room,
  side: Side,
  align: Align,
  gap: number,
  rtl: boolean,
) {
  const space = {
    top: at.y - gap - room.top - EDGE,
    bottom: room.height - room.bottom - EDGE - (at.y + at.height + gap),
    left: at.x - gap - EDGE,
    right: room.width - EDGE - (at.x + at.width + gap),
  };
  const need = (s: Side) => (s === "top" || s === "bottom" ? size.height : size.width);
  let now = side;
  if (need(now) > space[now] && space[OTHER[now]] > space[now]) now = OTHER[now];
  // A phone often has room on neither side.
  if ((now === "left" || now === "right") && need(now) > space[now]) now = "bottom";
  const upright = now === "top" || now === "bottom";
  let left: number;
  let top: number;
  if (upright) {
    const from = align === "start" ? !rtl : rtl;
    left =
      align === "center"
        ? at.x + at.width / 2 - size.width / 2
        : from
          ? at.x
          : at.x + at.width - size.width;
    top = now === "bottom" ? at.y + at.height + gap : at.y - gap - size.height;
  } else {
    left = now === "right" ? at.x + at.width + gap : at.x - gap - size.width;
    top =
      align === "center"
        ? at.y + at.height / 2 - size.height / 2
        : align === "start"
          ? at.y
          : at.y + at.height - size.height;
  }
  const within = (n: number, low: number, high: number) => Math.max(low, Math.min(n, high));
  return {
    side: now,
    left: within(left, EDGE, room.width - EDGE - size.width),
    top: within(top, room.top + EDGE, room.height - room.bottom - EDGE - size.height),
    maxHeight: Math.max(
      120,
      upright ? space[now] : room.height - room.top - room.bottom - EDGE * 2,
    ),
  };
}
type Node = {
  contains?: (other: unknown) => boolean;
  setAttribute?: (name: string, value: string) => void;
  showPopover?: () => void;
  matches?: (selector: string) => boolean;
};
type Doc = {
  addEventListener: (type: string, on: (e: never) => void, capture?: boolean) => void;
  removeEventListener: (type: string, on: (e: never) => void, capture?: boolean) => void;
};
function useKeyboardHeight() {
  const [high, set] = React.useState(0);
  React.useEffect(() => {
    if (Platform.OS === "web") return;
    const up = Keyboard.addListener("keyboardDidShow", (e) => set(e.endCoordinates.height));
    const down = Keyboard.addListener("keyboardDidHide", () => set(0));
    return () => {
      up.remove();
      down.remove();
    };
  }, []);
  return high;
}
/**
 * A box beside what opened it. A phone draws it in a window of its own, and a finger beside it closes it. A browser draws it in
 * the top layer of the page, where nothing cuts it off and it takes no focus, so the mouse can move between it and what opened it.
 * `modal` makes a browser use a window too.
 */
export function Floating({
  open,
  anchor,
  point,
  onClose,
  side = "bottom",
  align = "center",
  gap = 8,
  modal = false,
  glides = false,
  passive = false,
  title,
  onEnter,
  onLeave,
  style,
  children,
  ...props
}: Omit<ViewProps, "style"> & {
  open: boolean;
  /** What it belongs to. */
  anchor: React.RefObject<unknown>;
  /** A spot on the screen instead. */
  point?: Box;
  onClose: () => void;
  side?: Side;
  align?: Align;
  gap?: number;
  modal?: boolean;
  /** Slides to its new place when what it belongs to changes. */
  glides?: boolean;
  /** Only to look at. */
  passive?: boolean;
  /** The id of the words that name it. */
  title?: string;
  /** The mouse on it. */
  onEnter?: () => void;
  onLeave?: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const window = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const keyboard = useKeyboardHeight();
  const { shown, here } = useShown(open, t);
  const [at, setAt] = React.useState<Box>({ x: 0, y: 0, width: 0, height: 0 });
  const [size, setSize] = React.useState<Size | null>(null);
  const node = React.useRef<Node | null>(null);
  if (!shown && size) setSize(null);
  const inline = Platform.OS === "web" && !modal;
  const close = React.useRef(onClose);
  React.useEffect(() => {
    close.current = onClose;
  });
  const measure = React.useCallback(() => {
    const box = point ?? boxOf(anchor.current);
    if (!box) return;
    setAt((was) =>
      was.x === box.x && was.y === box.y && was.width === box.width && was.height === box.height
        ? was
        : box,
    );
  }, [anchor, point]);
  React.useLayoutEffect(() => {
    if (open) measure();
  });
  React.useEffect(() => {
    const doc = (globalThis as unknown as { document?: Doc }).document;
    if (!inline || !open || !doc) return;
    const away = (e: { target: unknown }) => {
      const owner = anchor.current as Node | null;
      if (!node.current?.contains?.(e.target) && !owner?.contains?.(e.target)) close.current();
    };
    const key = (e: { key: string }) => {
      if (e.key === "Escape") close.current();
    };
    doc.addEventListener("pointerdown", away);
    doc.addEventListener("keydown", key);
    doc.addEventListener("scroll", measure, true);
    return () => {
      doc.removeEventListener("pointerdown", away);
      doc.removeEventListener("keydown", key);
      doc.removeEventListener("scroll", measure, true);
    };
  }, [inline, open, anchor, measure]);
  const lift = React.useCallback(
    (view: unknown) => {
      const el = view as Node | null;
      node.current = el;
      if (!inline || !el?.showPopover || !el.setAttribute) return;
      el.setAttribute("popover", "manual");
      if (!el.matches?.(":popover-open")) el.showPopover();
    },
    [inline],
  );
  if (!shown) return null;
  const spot = place(
    at,
    size ?? { width: 0, height: 0 },
    {
      width: window.width,
      height: window.height,
      top: insets.top,
      bottom: Math.max(insets.bottom, keyboard),
    },
    side,
    align,
    gap,
    t.rtl,
  );
  const panel = (
    <Animated.View
      ref={lift as never}
      onLayout={(e) => {
        const box = e.nativeEvent.layout;
        if (box.width !== size?.width || box.height !== size.height)
          setSize({ width: box.width, height: box.height });
      }}
      {...web({ onPointerEnter: onEnter, onPointerLeave: onLeave })}
      {...props}
      style={[
        moves(
          t,
          glides && size
            ? ["opacity", "transform", "left", "top", "width"]
            : ["opacity", "transform"],
          t.time.pop,
        ),
        {
          position: "absolute",
          // Measured at the edge, so that the room there is does not make it narrow.
          left: size ? spot.left : 0,
          top: spot.top,
          maxWidth: window.width - EDGE * 2,
          maxHeight: spot.maxHeight,
        },
        // A popover of the browser comes with a place and a frame of its own.
        inline &&
          (web({ position: "fixed", right: "auto", bottom: "auto", margin: 0 }) as ViewStyle),
        passive && { pointerEvents: "none" },
        style,
        arrives(
          t,
          here && size !== null,
          spot.side === "top" ? 1 : spot.side === "bottom" ? -1 : 0,
        ),
      ]}
    >
      {children}
    </Animated.View>
  );
  if (inline) return panel;
  return (
    <Overlay shown onClose={onClose} title={title}>
      <Shade here={here} clear onPress={onClose} />
      {/* The places above are counted from the left. */}
      <View style={{ position: "absolute", inset: 0, direction: "ltr", pointerEvents: "box-none" }}>
        <View style={{ direction: t.rtl ? "rtl" : "ltr" }}>{panel}</View>
      </View>
    </Overlay>
  );
}
type Keyed = {
  key: string;
  preventDefault: () => void;
  currentTarget: {
    closest?: (selector: string) => {
      querySelectorAll: (selector: string) => ArrayLike<{ focus: () => void }>;
    } | null;
  };
};
/** Left, right, Home and End go between the things in a row, in a browser. */
export function arrows(e: unknown, row: string, items: string, rtl: boolean) {
  const { key, currentTarget, preventDefault } = e as Keyed;
  const step = key === "ArrowRight" ? 1 : key === "ArrowLeft" ? -1 : 0;
  if (!step && key !== "Home" && key !== "End") return;
  const all = Array.from(currentTarget.closest?.(row)?.querySelectorAll(items) ?? []);
  const at = all.indexOf(currentTarget as never);
  if (at < 0) return;
  preventDefault.call(e);
  const to =
    key === "Home"
      ? 0
      : key === "End"
        ? all.length - 1
        : (at + step * (rtl ? -1 : 1) + all.length) % all.length;
  all[to]?.focus();
}
