"use client";
import { IconGripVertical } from "@tabler/icons-react";
import { cn } from "cn";
import * as React from "react";
import { focus, touch } from "@/registry/paradise/lib/look";
import { over, play } from "@/registry/paradise/lib/motion";

/**
 * Rearranging by pointer and by keys, for lists, boards, grids and tables. What is held is kept as "this one goes to that
 * place" and laid over the data as it is now, so nothing is ever lost or doubled, even when the data changes on the way.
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
  /** The lanes stand under each other: up and down go on into the next one. */
  stacked?: boolean;
  /** It only goes up and down. */
  upright?: boolean;
  disabled?: boolean;
};

const HELP = "Space or enter picks it up, arrows move it, space drops it, escape puts it back.";
const own = (root: Element, selector: string) =>
  [root, ...root.querySelectorAll(selector)].filter(
    (e): e is HTMLElement => e.matches(selector) && e.closest("[data-sort-root]") === root,
  );
/** Where an element lies without what a movement adds to it just now. */
function layout(el: Element) {
  const r = el.getBoundingClientRect();
  const t = getComputedStyle(el).transform;
  const m =
    t && t !== "none" && typeof DOMMatrixReadOnly !== "undefined" ? new DOMMatrixReadOnly(t) : null;
  return new DOMRect(r.x - (m?.m41 ?? 0), r.y - (m?.m42 ?? 0), r.width, r.height);
}
/** A copy in the top layer of the browser: no scroll box cuts it off and it keeps the look of where it came from. */
function ghostOf(node: HTMLElement, root: HTMLElement) {
  const r = node.getBoundingClientRect();
  const box = document.createElement("div");
  let copy = node.cloneNode(true) as HTMLElement;
  if (node.tagName === "TR") {
    const table = document.createElement("table");
    table.className = node.closest("table")?.className ?? "";
    table.style.width = `${r.width}px`;
    const cells = [...copy.children] as HTMLElement[];
    [...node.children].forEach((c, i) => {
      const cell = cells[i];
      if (!cell) return;
      cell.style.width = `${c.getBoundingClientRect().width}px`;
      cell.style.position = "static";
    });
    table.createTBody().append(copy);
    copy = table;
  }
  for (const e of [copy, ...copy.querySelectorAll("*")])
    for (const a of ["id", "data-sort-item", "data-sort-handle", "data-held"]) e.removeAttribute(a);
  copy.style.margin = "0";
  copy.style.width = `${r.width}px`;
  copy.style.height = `${r.height}px`;
  copy.style.transform = "none";
  box.append(copy);
  box.setAttribute("popover", "manual");
  box.setAttribute("aria-hidden", "true");
  box.setAttribute("inert", "");
  box.dataset.sortGhost = "";
  box.style.cssText = `position:fixed;inset:0 auto auto 0;margin:0;padding:0;border:0;overflow:visible;background:var(--card);color:inherit;width:${r.width}px;height:${r.height}px;pointer-events:none;z-index:9999;border-radius:${getComputedStyle(node).borderRadius};box-shadow:var(--sh-pop, 0 8px 24px rgb(0 0 0 / 0.2));translate:${r.left}px ${r.top}px`;
  root.append(box);
  try {
    box.showPopover();
  } catch {
    // A browser without the top layer still has position fixed.
  }
  return { box, rect: r };
}
/** Scrolls what is near the pointer, the nearer to the edge the faster. */
function autoscroll(from: Element, x: number, y: number) {
  const EDGE = 48;
  const step = (at: number, low: number, high: number) =>
    at < low + EDGE
      ? -Math.ceil(Math.min(1, (low + EDGE - at) / EDGE) * 12)
      : at > high - EDGE
        ? Math.ceil(Math.min(1, (at - high + EDGE) / EDGE) * 12)
        : 0;
  let [moved, doneX, doneY] = [false, false, false];
  for (let el: Element | null = from; el; el = el.parentElement) {
    const page = el === document.scrollingElement;
    const style = getComputedStyle(el);
    const can = (o: string) => page || o === "auto" || o === "scroll";
    const r = page ? new DOMRect(0, 0, innerWidth, innerHeight) : el.getBoundingClientRect();
    const dx = !doneX && can(style.overflowX) ? step(x, r.left, r.right) : 0;
    const dy = !doneY && can(style.overflowY) ? step(y, r.top, r.bottom) : 0;
    if (!dx && !dy) continue;
    const [left, top] = [el.scrollLeft, el.scrollTop];
    el.scrollLeft += dx;
    el.scrollTop += dy;
    doneX ||= el.scrollLeft !== left;
    doneY ||= el.scrollTop !== top;
    moved ||= el.scrollLeft !== left || el.scrollTop !== top;
  }
  return moved;
}

/**
 * Give `root` to a box round it all, `lane(id)` to each list, `item(id)` to each thing and `handle(id)` to its grip, and put
 * `announcer` inside the root. Draw `lanes`, which is the order as it would be if it were dropped now.
 */
export function useSort(options: SortOptions) {
  const [hold, setHold] = React.useState<Hold | null>(null);
  const [said, setSaid] = React.useState("");
  const held = React.useRef<Hold | null>(null);
  const root = React.useRef<HTMLDivElement>(null);
  const latest = React.useRef(options);
  const end = React.useRef<(() => void) | null>(null);
  const settle = React.useRef<{ id: string; box: HTMLElement } | null>(null);
  const refocus = React.useRef<string | null>(null);
  const helpId = React.useId();
  React.useLayoutEffect(() => {
    latest.current = options;
  });

  const [api] = React.useState(() => {
    const set = (h: Hold | null) => {
      held.current = h;
      setHold(h);
    };
    const shown = () => {
      const h = held.current;
      return h ? moveIn(latest.current.lanes, h.id, h.to) : latest.current.lanes;
    };
    const where = (lanes: readonly Lane[], p: Place) => {
      const lane = lanes.find((l) => l.id === p.lane);
      const named = latest.current.laneName?.(p.lane);
      return `position ${p.index + 1} of ${lane?.ids.length ?? 0}${named ? ` in ${named}` : ""}`;
    };
    const pick = (id: string, by: Hold["by"]) => {
      const from = placeOf(latest.current.lanes, id);
      if (!from || latest.current.disabled) return;
      set({ id, from, to: from, by });
      setSaid(`Picked up ${latest.current.name(id)}, ${where(latest.current.lanes, from)}.`);
    };
    const go = (to: Place) => {
      const h = held.current;
      if (!h) return;
      const now = placeOf(shown(), h.id);
      const next = moveIn(latest.current.lanes, h.id, to);
      const at = placeOf(next, h.id);
      if (!at || (now && at.lane === now.lane && at.index === now.index)) return;
      set({ ...h, to: at });
      setSaid(`${latest.current.name(h.id)}, ${where(next, at)}.`);
    };
    const takes = (lane: string) =>
      lane === held.current?.from.lane || (latest.current.takes?.(lane) ?? true);
    const drop = () => {
      const h = held.current;
      if (!h) return;
      set(null);
      const { lanes, name, onMove } = latest.current;
      const from = placeOf(lanes, h.id);
      const next = moveIn(lanes, h.id, h.to);
      const to = placeOf(next, h.id);
      if (!from || !to) return;
      setSaid(`Dropped ${name(h.id)}, ${where(next, to)}.`);
      if (next !== lanes) onMove({ id: h.id, from, to }, next);
    };
    const cancel = () => {
      const h = held.current;
      if (!h) return;
      set(null);
      const from = placeOf(latest.current.lanes, h.id);
      if (from)
        setSaid(
          `Cancelled. ${latest.current.name(h.id)} is back at ${where(latest.current.lanes, from)}.`,
        );
    };

    const keys = (e: React.KeyboardEvent, id: string) => {
      const h = held.current;
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        if (e.repeat) return;
        refocus.current = id;
        if (h?.id === id) drop();
        else {
          cancel();
          pick(id, "key");
        }
        return;
      }
      if (h?.id !== id) return;
      // Going on with tab puts it back first, and the focus goes on from there.
      if (e.key === "Tab") return cancel();
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        refocus.current = id;
        cancel();
        return;
      }
      const lanes = shown();
      const at = placeOf(lanes, id);
      if (!at) return;
      const { grid } = latest.current;
      const along: Record<string, number> = grid
        ? { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }
        : { ArrowUp: -1, ArrowDown: 1 };
      const across = grid ? 0 : e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
      const step = along[e.key];
      if (step === undefined && !across && e.key !== "Home" && e.key !== "End") return;
      e.preventDefault();
      refocus.current = id;
      if (across) {
        for (let i = lanes.findIndex((l) => l.id === at.lane) + across; lanes[i]; i += across) {
          const lane = lanes[i];
          if (!lane) break;
          if (takes(lane.id)) return go({ lane: lane.id, index: at.index });
          setSaid(`${latest.current.laneName?.(lane.id) ?? "That list"} takes no more.`);
        }
        return;
      }
      if (latest.current.stacked && step) {
        const here = lanes.findIndex((l) => l.id === at.lane);
        const length = lanes[here]?.ids.length ?? 0;
        if (at.index + step < 0 || at.index + step >= length) {
          for (let i = here + step; lanes[i]; i += step) {
            const lane = lanes[i];
            if (lane && takes(lane.id))
              return go({ lane: lane.id, index: step < 0 ? lane.ids.length : 0 });
          }
          return;
        }
      }
      const index = e.key === "Home" ? 0 : e.key === "End" ? Infinity : at.index + (step ?? 0);
      go({ lane: at.lane, index });
    };

    const press = (e: React.PointerEvent<HTMLElement>, id: string) => {
      if (e.button !== 0 || end.current || latest.current.disabled) return;
      const target = e.target as Element;
      // A list inside a tile looks after itself: its rows do not take the tile with them.
      if (target.closest("[data-sort-root]") !== root.current) return;
      const grip = target.closest("[data-sort-handle]");
      // A finger that goes over a card scrolls; it drags by the grip. The mouse takes it anywhere that is not a control.
      if (
        !grip &&
        (e.pointerType !== "mouse" ||
          target.closest("a,button,input,select,textarea,label,[contenteditable]"))
      )
        return;
      const node = e.currentTarget;
      const box = root.current;
      if (!box) return;
      if (e.pointerType === "mouse") e.preventDefault();
      const start = { x: e.clientX, y: e.clientY };
      const pointer = e.pointerId;
      let at = start;
      let ghost: ReturnType<typeof ghostOf> | null = null;
      let frame = 0;
      let lastOver = "";

      const aim = () => {
        const h = held.current;
        if (!h) return;
        const lanes = own(box, "[data-sort-lane]");
        const far = (el: Element) => {
          const r = el.getBoundingClientRect();
          return Math.hypot(
            Math.max(r.left - at.x, 0, at.x - r.right),
            Math.max(r.top - at.y, 0, at.y - r.bottom),
          );
        };
        const el = lanes.reduce<HTMLElement | null>(
          (best, l) => (!best || far(l) < far(best) ? l : best),
          null,
        );
        const lane = el?.dataset.sortLane;
        if (!el || lane === undefined || !takes(lane)) return;
        const now = shown();
        const ids = now.find((l) => l.id === lane)?.ids.filter((x) => x !== h.id) ?? [];
        const items = own(box, "[data-sort-item]").filter((i) => el.contains(i));
        const others = items.filter((i) => i.dataset.sortItem !== h.id);
        const index = (i: Element | undefined) =>
          ids.indexOf((i as HTMLElement | undefined)?.dataset.sortItem ?? "");
        const here = placeOf(now, h.id);
        if (latest.current.grid) {
          const over = items.find((i) => {
            const r = layout(i);
            return at.x >= r.left && at.x <= r.right && at.y >= r.top && at.y <= r.bottom;
          });
          const key = over?.dataset.sortItem ?? "";
          // Once for each tile it comes over: a tile of another size would else go to and fro under a still hand.
          if (key === lastOver) return;
          lastOver = key;
          if (over && key !== h.id) {
            const seen = now.find((l) => l.id === lane)?.ids.indexOf(key) ?? -1;
            if (seen >= 0) go({ lane, index: seen });
          } else if (!over && others.every((i) => layout(i).bottom < at.y))
            go({ lane, index: ids.length });
          return;
        }
        const before = others.find((i) => {
          const r = layout(i);
          return at.y < r.top + r.height / 2;
        });
        const last = others.at(-1);
        if (before) go({ lane, index: index(before) });
        else if (last) go({ lane, index: index(last) + 1 });
        else if (here?.lane !== lane) go({ lane, index: 0 });
      };
      const follow = () => {
        if (!ghost) return;
        // Under the pointer as it was taken, and never out of the box it belongs to.
        const { rect } = ghost;
        const r = box.getBoundingClientRect();
        const within = (n: number, low: number, high: number) =>
          Math.max(low, Math.min(n, Math.max(low, high)));
        const x = latest.current.upright
          ? rect.left
          : within(at.x - (start.x - rect.left), r.left, r.right - rect.width);
        const y = within(at.y - (start.y - rect.top), r.top, r.bottom - rect.height);
        ghost.box.style.translate = `${x}px ${y}px`;
      };
      const tick = () => {
        const under = own(box, "[data-sort-lane]").find((l) => {
          const r = l.getBoundingClientRect();
          return at.x >= r.left && at.x <= r.right;
        });
        if (autoscroll(under ?? box, at.x, at.y)) {
          follow();
          aim();
        }
        frame = requestAnimationFrame(tick);
      };
      const stop = (keep: boolean) => {
        removeEventListener("pointermove", move);
        removeEventListener("pointerup", up);
        removeEventListener("pointercancel", abort);
        removeEventListener("keydown", escape, true);
        removeEventListener("blur", abort);
        cancelAnimationFrame(frame);
        end.current = null;
        if (!ghost) return;
        if (box.hasPointerCapture?.(pointer)) box.releasePointerCapture(pointer);
        // The click that a browser sends after a drag is not meant.
        const swallow = (c: Event) => (c.stopPropagation(), c.preventDefault());
        addEventListener("click", swallow, true);
        setTimeout(() => removeEventListener("click", swallow, true));
        if (keep) settle.current = { id, box: ghost.box };
        else ghost.box.remove();
      };
      const move = (m: PointerEvent) => {
        if (m.pointerId !== pointer) return;
        at = { x: m.clientX, y: m.clientY };
        if (!ghost) {
          if (Math.hypot(at.x - start.x, at.y - start.y) < 5) return;
          cancel();
          settle.current?.box.remove();
          settle.current = null;
          ghost = ghostOf(node, box);
          // The box stays in the page while a card is drawn anew in another list, so the pointer is not lost with it.
          try {
            box.setPointerCapture(pointer);
          } catch {
            // Nothing to hold, such as in a test.
          }
          pick(id, "pointer");
          frame = requestAnimationFrame(tick);
        }
        follow();
        aim();
      };
      const up = (u: PointerEvent) => {
        if (u.pointerId !== pointer) return;
        const dragged = Boolean(ghost);
        stop(true);
        if (dragged) drop();
      };
      const abort = () => {
        const dragged = Boolean(ghost);
        stop(false);
        if (dragged) cancel();
      };
      const escape = (k: KeyboardEvent) => {
        if (k.key !== "Escape" || !ghost) return;
        k.preventDefault();
        k.stopPropagation();
        abort();
      };
      addEventListener("pointermove", move);
      addEventListener("pointerup", up);
      addEventListener("pointercancel", abort);
      addEventListener("keydown", escape, true);
      addEventListener("blur", abort);
      end.current = abort;
    };
    return { keys, press, pick, drop, cancel };
  });

  // Something taken away by others while it is held is let go of.
  const gone = hold !== null && !placeOf(options.lanes, hold.id);
  React.useEffect(() => {
    if (!gone) return;
    end.current?.();
    held.current = null;
    setHold(null);
  }, [gone]);
  React.useEffect(
    () => () => {
      end.current?.();
      settle.current?.box.remove();
    },
    [],
  );
  // A press elsewhere ends a hold by the keys.
  const byKey = hold?.by === "key";
  React.useEffect(() => {
    if (!byKey) return;
    addEventListener("pointerdown", api.cancel, true);
    return () => removeEventListener("pointerdown", api.cancel, true);
  }, [byKey, api]);
  React.useLayoutEffect(() => {
    const box = root.current;
    if (!box) return;
    const id = refocus.current;
    if (id !== null) {
      // Drawn anew in another list, the grip gets the focus again.
      const grip = own(box, "[data-sort-handle]").find((e) => e.dataset.sortHandle === id);
      if (grip && document.activeElement !== grip) grip.focus({ preventScroll: true });
      grip?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
      if (!held.current) refocus.current = null;
    }
    const s = settle.current;
    if (!s || held.current) return;
    // Let go: the copy goes the last bit to where the thing now lies.
    const node = own(box, "[data-sort-item]").find((e) => e.dataset.sortItem === s.id);
    const done = () => {
      s.box.remove();
      node?.removeAttribute("data-settling");
      if (settle.current === s) settle.current = null;
    };
    const to = node && layout(node);
    const a =
      to &&
      play(s.box, [
        { translate: s.box.style.translate },
        { translate: `${to.left}px ${to.top}px` },
      ]);
    if (!a || !to) return done();
    node.setAttribute("data-settling", "");
    s.box.style.translate = `${to.left}px ${to.top}px`;
    over(a, done);
  });

  const lanes = hold && !gone ? moveIn(options.lanes, hold.id, hold.to) : options.lanes;
  return {
    lanes,
    held: gone ? null : (hold?.id ?? null),
    root: { ref: root, "data-sort-root": "" },
    lane: (id: string) => ({ "data-sort-lane": id }),
    item: (id: string) => ({
      "data-sort-item": id,
      "data-held": hold?.id === id ? hold.by : undefined,
      onPointerDown: (e: React.PointerEvent<HTMLElement>) => api.press(e, id),
    }),
    handle: (id: string) => ({
      "data-sort-handle": id,
      "aria-label": `Move ${options.name(id)}`,
      "aria-describedby": helpId,
      "aria-pressed": hold?.id === id,
      disabled: options.disabled,
      onKeyDown: (e: React.KeyboardEvent) => api.keys(e, id),
      // Space also clicks when it is let go.
      onKeyUp: (e: React.KeyboardEvent) => e.key === " " && e.preventDefault(),
      // A screen reader presses with a click that has no count.
      onClick: (e: React.MouseEvent) => {
        if (e.detail !== 0) return;
        refocus.current = id;
        if (held.current?.id === id) api.drop();
        else api.pick(id, "key");
      },
      onBlur: (e: React.FocusEvent) => {
        if (held.current?.by === "key" && held.current.id === id && e.relatedTarget) api.cancel();
      },
    }),
    announcer: (
      <>
        <span id={helpId} className="sr-only">
          {HELP}
        </span>
        <span aria-live="assertive" aria-atomic className="sr-only">
          {said}
        </span>
      </>
    ),
  };
}

/** Looks of a thing while it is held: a faded place under the pointer's copy, a ring when the keys carry it. */
export const heldLook =
  "data-[held=pointer]:opacity-35 data-[held=key]:outline-2 data-[held=key]:outline-offset-1 data-[held=key]:outline-ring data-settling:opacity-0";

/** The grip: what a finger drags and the keys pick up. Give it `sort.handle(id)`. */
export function Grip({ className, ...props }: React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      data-slot="grip"
      className={cn(
        "grid size-7 shrink-0 cursor-grab touch-none place-items-center rounded-(--r-item) text-muted-foreground hover:bg-accent hover:text-foreground active:cursor-grabbing disabled:cursor-default disabled:opacity-40",
        focus,
        touch,
        className,
      )}
      {...props}
    >
      <IconGripVertical aria-hidden className="size-4.5" />
    </button>
  );
}
