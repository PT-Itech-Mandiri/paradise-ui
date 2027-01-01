import * as React from "react";
import { AccessibilityInfo, Platform, Text, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import { feel } from "@/registry/paradise/lib/feel";
import { IconGripVertical } from "@/registry/paradise/lib/icons";
import { TOUCH, useTheme, web } from "@/registry/paradise/lib/theme";

/**
 * Rearranging by finger and by keys, for lists, boards and grids. What is held is kept as "this one goes to that place" and
 * laid over the data as it is now, so nothing is ever lost or doubled, even when the data changes on the way.
 * A finger or mouse carries a copy and a line shows where it will go. The keys move the thing itself.
 */
export type Lane = { id: string; ids: readonly string[] };
export type Place = { lane: string; index: number };
export type Move = { id: string; from: Place; to: Place };

export function placeOf(lanes: readonly Lane[], id: string): Place | null {
  for (const l of lanes) {
    const index = l.ids.indexOf(id);
    if (index >= 0) return { lane: l.id, index };
  }
  return null;
}
/** One id to another place. An unknown id or lane changes nothing; a place past the end is the end. */
export function moveIn(lanes: readonly Lane[], id: string, to: Place): readonly Lane[] {
  const from = placeOf(lanes, id);
  const target = lanes.find((l) => l.id === to.lane);
  if (!from || !target) return lanes;
  const rest = target.ids.filter((x) => x !== id);
  const index = Math.max(0, Math.min(rest.length, to.index));
  if (from.lane === to.lane && from.index === index) return lanes;
  return lanes.map((l) =>
    l.id === to.lane
      ? { id: l.id, ids: [...rest.slice(0, index), id, ...rest.slice(index)] }
      : l.id === from.lane
        ? { id: l.id, ids: l.ids.filter((x) => x !== id) }
        : l,
  );
}

type Node = React.ComponentRef<typeof View>;
type Rect = { x: number; y: number; width: number; height: number };
type Hold = { id: string; from: Place; to: Place; by: "key" | "pointer" };
export type SortOptions = {
  lanes: readonly Lane[];
  /** Once, when something was let go at another place. */
  onMove: (move: Move, lanes: readonly Lane[]) => void;
  /** What a thing is called when it is read out. */
  name: (id: string) => string;
  laneName?: (lane: string) => string;
  /** Say false for a lane that takes no more. The lane it comes from always takes it back. */
  takes?: (lane: string) => boolean;
  /** The items stand in a grid: every arrow is one place back or forth. */
  grid?: boolean;
  /** The copy only goes up and down. */
  upright?: boolean;
  disabled?: boolean;
  /** Where the finger is while it carries something, for scrolling along or turning a page. */
  onDrag?: (x: number, y: number) => void;
};

export const HELP =
  "Space or enter picks it up, arrows move it, space drops it, escape puts it back.";
const measure = (view: Node | null, done: (rect: Rect) => void) =>
  view?.measureInWindow((x, y, width, height) => done({ x, y, width, height }));

export function useSort(options: SortOptions) {
  const { rtl } = useTheme();
  const [hold, setHold] = React.useState<Hold | null>(null);
  const [said, setSaid] = React.useState("");
  const [at, setAt] = React.useState<{ x: number; y: number } | null>(null);
  const held = React.useRef<Hold | null>(null);
  const latest = React.useRef(options);
  latest.current = options;
  const nodes = React.useRef({
    root: null as Node | null,
    lanes: new Map<string, Node>(),
    items: new Map<string, Node>(),
    grips: new Map<string, Node>(),
  });
  const rects = React.useRef({
    root: null as Rect | null,
    lanes: new Map<string, Rect>(),
    items: new Map<string, Rect>(),
  });
  const grabbed = React.useRef<{ dx: number; dy: number; item: Rect } | null>(null);
  const focus = React.useRef<string | null>(null);

  const set = (h: Hold | null) => {
    held.current = h;
    setHold(h);
  };
  const say = (words: string) => {
    setSaid(words);
    if (Platform.OS !== "web") AccessibilityInfo.announceForAccessibility(words);
  };
  const shownFor = (h: Hold | null) =>
    h ? moveIn(latest.current.lanes, h.id, h.to) : latest.current.lanes;
  const where = (lanes: readonly Lane[], p: Place) => {
    const lane = lanes.find((l) => l.id === p.lane);
    const named = latest.current.laneName?.(p.lane);
    return `position ${p.index + 1} of ${lane?.ids.length ?? 0}${named ? ` in ${named}` : ""}`;
  };
  const takes = (lane: string) =>
    lane === held.current?.from.lane || (latest.current.takes?.(lane) ?? true);
  const pick = (id: string, by: Hold["by"]) => {
    const from = placeOf(latest.current.lanes, id);
    if (!from || latest.current.disabled) return;
    set({ id, from, to: from, by });
    feel("down");
    say(`Picked up ${latest.current.name(id)}, ${where(latest.current.lanes, from)}.`);
  };
  const go = (to: Place) => {
    const h = held.current;
    if (!h) return;
    const now = placeOf(shownFor(h), h.id);
    const next = moveIn(latest.current.lanes, h.id, to);
    const there = placeOf(next, h.id);
    if (!there || (now && there.lane === now.lane && there.index === now.index)) return;
    set({ ...h, to: there });
    feel("tick");
    say(`${latest.current.name(h.id)}, ${where(next, there)}.`);
  };
  const drop = () => {
    const h = held.current;
    if (!h) return;
    set(null);
    setAt(null);
    const { lanes, name, onMove } = latest.current;
    const from = placeOf(lanes, h.id);
    const next = moveIn(lanes, h.id, h.to);
    const to = placeOf(next, h.id);
    if (!from || !to) return;
    feel("up");
    say(`Dropped ${name(h.id)}, ${where(next, to)}.`);
    if (next !== lanes) onMove({ id: h.id, from, to }, next);
  };
  const cancel = () => {
    const h = held.current;
    if (!h) return;
    set(null);
    setAt(null);
    const from = placeOf(latest.current.lanes, h.id);
    if (from)
      say(
        `Cancelled. ${latest.current.name(h.id)} is back at ${where(latest.current.lanes, from)}.`,
      );
  };
  /** One step by an arrow: `up`, `down`, `left`, `right`, `first` or `last`. */
  const step = (id: string, way: string) => {
    const lanes = shownFor(held.current);
    const here = placeOf(lanes, id);
    if (!here) return;
    const { grid } = latest.current;
    if (!grid && (way === "left" || way === "right")) {
      const by = way === "left" ? -1 : 1;
      for (let i = lanes.findIndex((l) => l.id === here.lane) + by; lanes[i]; i += by) {
        const lane = lanes[i];
        if (!lane) break;
        if (takes(lane.id)) return go({ lane: lane.id, index: here.index });
        say(`${latest.current.laneName?.(lane.id) ?? "That list"} takes no more.`);
      }
      return;
    }
    const index =
      way === "first"
        ? 0
        : way === "last"
          ? Number.MAX_SAFE_INTEGER
          : here.index + (way === "up" || way === "left" ? -1 : 1);
    go({ lane: here.lane, index });
  };
  /** What a screen reader asks for. Without a hold it moves at once. */
  const act = (id: string, way: string) => {
    if (latest.current.disabled) return;
    if (way === "activate") {
      if (held.current?.id === id) drop();
      else {
        cancel();
        pick(id, "key");
      }
      return;
    }
    if (held.current?.id === id) return step(id, way);
    cancel();
    pick(id, "key");
    step(id, way);
    drop();
  };
  const key = (
    e: { key: string; preventDefault: () => void; stopPropagation?: () => void; repeat?: boolean },
    id: string,
  ) => {
    const h = held.current;
    if (latest.current.disabled) return;
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      if (e.repeat) return;
      focus.current = id;
      act(id, "activate");
      return;
    }
    if (h?.id !== id) return;
    // Going on with tab puts it back first, and the focus goes on from there.
    if (e.key === "Tab") return cancel();
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation?.();
      focus.current = id;
      cancel();
      return;
    }
    const way = {
      ArrowUp: "up",
      ArrowDown: "down",
      ArrowLeft: rtl ? "right" : "left",
      ArrowRight: rtl ? "left" : "right",
      Home: "first",
      End: "last",
    }[e.key];
    if (!way) return;
    e.preventDefault();
    focus.current = id;
    step(id, way);
  };

  const measureAll = () => {
    const n = nodes.current;
    const r = rects.current;
    measure(n.root, (rect) => (r.root = rect));
    for (const [id, v] of n.lanes) measure(v, (rect) => r.lanes.set(id, rect));
    for (const [id, v] of n.items) measure(v, (rect) => r.items.set(id, rect));
  };
  const aim = (x: number, y: number) => {
    const h = held.current;
    if (!h) return;
    const { lanes, grid } = latest.current;
    const r = rects.current;
    const far = (b: Rect) =>
      Math.hypot(Math.max(b.x - x, 0, x - b.x - b.width), Math.max(b.y - y, 0, y - b.y - b.height));
    let best: { lane: Lane; far: number } | null = null;
    for (const lane of lanes) {
      const rect = r.lanes.get(lane.id);
      if (rect && (!best || far(rect) < best.far)) best = { lane, far: far(rect) };
    }
    if (!best || !takes(best.lane.id)) return;
    const { id: lane, ids } = best.lane;
    const others = ids.filter((i) => i !== h.id);
    if (grid) {
      const over = ids.find((i) => {
        const b = r.items.get(i);
        return b && x >= b.x && x <= b.x + b.width && y >= b.y && y <= b.y + b.height;
      });
      if (over === h.id) go(h.from);
      else if (over) go({ lane, index: ids.indexOf(over) });
      else if (others.every((i) => (r.items.get(i)?.y ?? 0) + (r.items.get(i)?.height ?? 0) < y))
        go({ lane, index: others.length });
      return;
    }
    // Only what is drawn counts, which with pages is the page that is on.
    const drawn = others.filter((i) => nodes.current.items.has(i) && r.items.has(i));
    const before = drawn.find((i) => {
      const b = r.items.get(i)!;
      return y < b.y + b.height / 2;
    });
    const last = drawn.at(-1);
    if (before) go({ lane, index: others.indexOf(before) });
    else if (last) go({ lane, index: others.indexOf(last) + 1 });
    else go({ lane, index: 0 });
  };
  const drag = {
    start: (id: string, x: number, y: number) => {
      cancel();
      const item = rects.current.items.get(id);
      grabbed.current = item ? { dx: x - item.x, dy: y - item.y, item } : null;
      pick(id, "pointer");
      setAt({ x, y });
    },
    move: (x: number, y: number) => {
      if (held.current?.by !== "pointer") return;
      setAt({ x, y });
      latest.current.onDrag?.(x, y);
      // A list that scrolled or turned a page is measured again.
      measureAll();
      aim(x, y);
    },
    end: (keep: boolean) => {
      if (held.current?.by !== "pointer") return;
      if (keep) drop();
      else cancel();
    },
  };

  // Something taken away by others while it is held is let go of.
  const gone = hold !== null && !placeOf(options.lanes, hold.id);
  React.useEffect(() => {
    if (!gone) return;
    held.current = null;
    setHold(null);
    setAt(null);
  }, [gone]);
  // Drawn anew in another list, the grip gets the focus again.
  React.useEffect(() => {
    if (Platform.OS !== "web" || !focus.current) return;
    (nodes.current.grips.get(focus.current) as unknown as HTMLElement | undefined)?.focus();
    if (!held.current) focus.current = null;
  });

  const keep =
    <K,>(map: Map<K, Node>, key: K) =>
    (v: Node | null) => {
      if (v) map.set(key, v);
      else map.delete(key);
    };
  const live = gone ? null : hold;
  const lanes = live?.by === "key" ? shownFor(live) : options.lanes;
  /** Where the line of a carried copy goes. */
  let mark: { id?: string; lane: string; side: "before" | "after" | "over" } | null = null;
  if (
    live?.by === "pointer" &&
    (live.to.lane !== live.from.lane || live.to.index !== live.from.index)
  ) {
    const ids = options.lanes.find((l) => l.id === live.to.lane)?.ids ?? [];
    const others = ids.filter((i) => i !== live.id);
    if (options.grid)
      mark = { id: ids[live.to.index] ?? ids.at(-1), lane: live.to.lane, side: "over" };
    else if (others[live.to.index])
      mark = { id: others[live.to.index], lane: live.to.lane, side: "before" };
    else mark = { id: others.at(-1), lane: live.to.lane, side: "after" };
  }
  const grab = grabbed.current;
  const root = rects.current.root;
  let ghost: { left: number; top: number; width: number; height: number } | null = null;
  if (live?.by === "pointer" && at && grab && root) {
    const within = (n: number, high: number) => Math.max(0, Math.min(n, Math.max(0, high)));
    ghost = {
      left: options.upright
        ? grab.item.x - root.x
        : within(at.x - grab.dx - root.x, root.width - grab.item.width),
      top: within(at.y - grab.dy - root.y, root.height - grab.item.height),
      width: grab.item.width,
      height: grab.item.height,
    };
  }
  return {
    lanes,
    held: live?.id ?? null,
    /** `key` or `pointer` while something is held. */
    by: live?.by ?? null,
    mark,
    ghost,
    measureAll,
    drag,
    root: {
      ref: (v: Node | null) => {
        nodes.current.root = v;
      },
    },
    lane: (id: string) => ({ ref: keep(nodes.current.lanes, id), collapsable: false }),
    item: (id: string) => ({ ref: keep(nodes.current.items, id), collapsable: false }),
    grip: (id: string) => ({
      id,
      label: `Move ${options.name(id)}`,
      held: live?.id === id,
      disabled: Boolean(options.disabled),
      sideways: !options.upright && !options.grid,
      gripRef: keep(nodes.current.grips, id),
      onStart: (x: number, y: number) => drag.start(id, x, y),
      onMove: drag.move,
      onEnd: drag.end,
      onGrab: measureAll,
      onAct: (way: string) => act(id, way),
      onKey: (e: Parameters<typeof key>[0]) => key(e, id),
    }),
    announcer: (
      <Text
        aria-live="assertive"
        style={{ position: "absolute", width: 1, height: 1, opacity: 0, overflow: "hidden" }}
      >
        {said}
      </Text>
    ),
  };
}

/** The grip: what a finger drags and the keys pick up. Give it `sort.grip(id)`. */
export function Grip({
  id,
  label,
  held,
  disabled,
  sideways,
  gripRef,
  onStart,
  onMove,
  onEnd,
  onGrab,
  onAct,
  onKey,
}: ReturnType<ReturnType<typeof useSort>["grip"]>) {
  const t = useTheme();
  const pan = usePanGesture({
    testID: `grip-${id}`,
    enabled: !disabled,
    runOnJS: true,
    minDistance: 4,
    onBegin: onGrab,
    onActivate: (e) => onStart(e.absoluteX, e.absoluteY),
    onUpdate: (e) => onMove(e.absoluteX, e.absoluteY),
    onDeactivate: (e) => onEnd(!e.canceled),
  });
  return (
    <GestureDetector gesture={pan} touchAction="none">
      <View
        ref={gripRef}
        accessible
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityHint={HELP}
        accessibilityState={{ selected: held, disabled }}
        accessibilityActions={[
          { name: "activate" },
          { name: "up", label: "Move up" },
          { name: "down", label: "Move down" },
          ...(sideways
            ? [
                { name: "left", label: "Move to the previous column" },
                { name: "right", label: "Move to the next column" },
              ]
            : []),
        ]}
        onAccessibilityAction={(e) => onAct(e.nativeEvent.actionName)}
        {...web({
          tabIndex: disabled ? -1 : 0,
          "aria-pressed": held,
          "aria-disabled": disabled || undefined,
          onKeyDown: onKey,
        })}
        style={[
          {
            width: TOUCH,
            height: TOUCH,
            flexShrink: 0,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: t.radius.item,
            backgroundColor: held ? t.colors.accent : "transparent",
            opacity: disabled ? 0.4 : 1,
          },
          web({
            cursor: disabled ? "default" : "grab",
            outlineColor: t.colors.ring,
            userSelect: "none",
          }),
        ]}
      >
        <IconGripVertical color={t.colors.mutedForeground} size={18} />
      </View>
    </GestureDetector>
  );
}
