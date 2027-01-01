"use client";
import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";
import { cn } from "cn";
import * as React from "react";
import { flushSync } from "react-dom";
import { useMedia } from "@/registry/paradise/hooks/use-media";
import { useWidth } from "@/registry/paradise/hooks/use-width";
import { focus } from "@/registry/paradise/lib/look";
import { EYE, type Move, PageTurner, type TurnMoment } from "@/registry/paradise/lib/page-turn";
import { IconButton } from "@/registry/paradise/ui/icon-button";
import { SelectField } from "@/registry/paradise/ui/select";

export type BookSection = { label: string; page: number; color?: string };
export type BookMoment = TurnMoment;
/** How far a cover stands out round the pages. */
const BOARD = 7;
const SLOP = 6;
/** Where the page is wide enough for two of them. */
const TWO = 560;

type Side = {
  key: string;
  kind: "cover" | "inside" | "page" | "blank";
  node?: React.ReactNode;
  number?: number;
};
/** The sides of the paper in the order one reads them, and which of them each view shows. */
export function layout(count: number, covers: boolean, two: boolean) {
  const pages = (list: Side[]) => {
    for (let i = 0; i < count; i++) list.push({ key: `p${i}`, kind: "page", number: i + 1 });
    return list;
  };
  if (!two) {
    const sides = pages(covers ? [{ key: "front", kind: "cover" }] : []);
    if (covers) sides.push({ key: "back", kind: "cover" });
    return {
      sides,
      first: 0,
      last: Math.max(0, sides.length - 1),
      at: (view: number) => [null, view] as const,
    };
  }
  // Two and two: right sides are even, left sides are odd. A book without covers begins with a left page.
  const sides = pages(
    covers
      ? [
          { key: "front", kind: "cover" },
          { key: "in-front", kind: "inside" },
        ]
      : [{ key: "none", kind: "blank" }],
  );
  if (count % 2) sides.push({ key: "blank", kind: "blank" });
  if (covers) sides.push({ key: "in-back", kind: "inside" }, { key: "back", kind: "cover" });
  const views = Math.floor(sides.length / 2);
  return {
    sides,
    first: covers ? 0 : 1,
    last: covers ? views : Math.max(1, views),
    at: (view: number) =>
      [
        view > 0 && view * 2 - 1 < sides.length ? view * 2 - 1 : null,
        view * 2 < sides.length ? view * 2 : null,
      ] as const,
  };
}
/** Views a hand would pass on the way: the next one, the one before the goal, the goal. */
export function wayTo(from: number, to: number): number[] {
  const dir = Math.sign(to - from);
  return [...new Set([from + dir, to - dir, to])].filter(
    (v) => (v - from) * dir > 0 && (to - v) * dir >= 0,
  );
}

const CLOTH =
  "repeating-linear-gradient(0deg,rgb(0 0 0/0.045) 0 1px,#0000 1px 3px),repeating-linear-gradient(90deg,rgb(0 0 0/0.06) 0 1px,#0000 1px 3px)";
const hinge = (deg: number) =>
  `linear-gradient(${deg}deg,rgb(0 0 0/0.2),rgb(0 0 0/0.05) 3.2%,#0000 3.4% 6%,rgb(0 0 0/0.2) 6.5%,rgb(0 0 0/0.02) 7.6%,#0000 8%)`;

/**
 * A book with a cover and pages that bend. Pull a page anywhere, click its outer edge, swipe, or use the arrow keys, Home
 * and End. Two pages side by side where there is room, one on a phone. Press Next as fast as you like: every leaf goes
 * on by itself. With reduced motion the next pages are simply there.
 */
export function FlipBook({
  label,
  children,
  cover,
  backCover,
  coverColor = "var(--primary)",
  coverInk = coverColor === "var(--primary)" ? "var(--primary-foreground)" : "#fff",
  sections,
  page: asked,
  defaultPage,
  onPageChange,
  onMoment,
  ratio = 0.74,
  maxPage = 400,
  view: mode = "auto",
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  label: string;
  /** Each child is a page. */
  children: React.ReactNode;
  /** What is on the front. Without it the book has no covers and lies open. */
  cover?: React.ReactNode;
  backCover?: React.ReactNode;
  coverColor?: string;
  /** What is written on it. White, unless the cover has the accent of the page. */
  coverInk?: string;
  sections?: readonly BookSection[];
  /** The first page in sight: 0 is the closed front, one more than there are pages the closed back. */
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  onMoment?: (moment: BookMoment) => void;
  /** Width of a page for a height of 1. */
  ratio?: number;
  /** Widest page in pixels. */
  maxPage?: number;
  view?: "auto" | "one" | "two";
}) {
  // The same as long as the children are: then a turn draws no page anew.
  const pages = React.useMemo(() => React.Children.toArray(children), [children]);
  const count = pages.length;
  const covers = cover !== undefined;
  const root = React.useRef<HTMLDivElement>(null);
  const width = useWidth(root);
  const two = mode === "two" || (mode === "auto" && (width === 0 || width >= TWO));
  const calm = useMedia("(prefers-reduced-motion: reduce)");
  const plan = React.useMemo(() => layout(count, covers, two), [count, covers, two]);
  const tabs = two && sections && sections.length <= 9 ? sections : undefined;

  // From pages to views and back.
  const viewOf = React.useCallback(
    (page: number) => {
      const i = plan.sides.findIndex((s) => s.number === Math.max(1, Math.min(page, count)));
      if (covers && page <= 0) return plan.first;
      if (covers && page > count) return plan.last;
      return two ? Math.ceil(i / 2) : Math.max(0, i);
    },
    [plan, count, covers, two],
  );
  const pageOf = React.useCallback(
    (view: number) => {
      const seen = plan.at(view).flatMap((i) => (i === null ? [] : (plan.sides[i]?.number ?? [])));
      return seen[0] ?? (view <= plan.first ? 0 : count + 1);
    },
    [plan, count],
  );
  const [page, setPage] = React.useState(asked ?? defaultPage ?? (covers ? 0 : 1));
  const view = Math.min(plan.last, Math.max(plan.first, viewOf(page)));
  /** Views whose pages are in the document: those beside each one that a leaf stands between. */
  const [near, setNear] = React.useState<readonly number[]>([view - 1, view, view + 1]);

  const book = React.useRef<HTMLDivElement>(null);
  const host = React.useRef<HTMLDivElement>(null);
  const blank = React.useRef<HTMLDivElement>(null);
  const casts = React.useRef<Record<"left" | "right", HTMLSpanElement | null>>({
    left: null,
    right: null,
  });
  const grounds = React.useRef<Record<"left" | "right", HTMLSpanElement | null>>({
    left: null,
    right: null,
  });
  const blocks = React.useRef<Record<"left" | "right", HTMLSpanElement | null>>({
    left: null,
    right: null,
  });
  const turner = React.useRef<PageTurner | null>(null);
  const drag = React.useRef<{
    id: number;
    x: number;
    y: number;
    from: 1 | -1;
    edge: boolean;
    moved: boolean;
    held: boolean;
  } | null>(null);
  const noClick = React.useRef(false);
  /** Views whose pages were asked for. */
  const asks = React.useRef(new Set<number>());
  const peeking = React.useRef(false);
  const grip = React.useRef<HTMLSpanElement>(null);

  // Sizes: a page as wide as there is room for, with a margin for the covers and the tabs.
  const beside = tabs ? 38 : two ? 14 : 12;
  const w = Math.max(
    120,
    Math.floor(
      two ? Math.min(maxPage, (width - beside * 2) / 2) : Math.min(maxPage, width - beside * 2),
    ),
  );
  const h = Math.round(w / ratio);
  const live = { plan, two, covers, w, count, onPageChange, onMoment, pageOf, view, calm, page };
  const now = React.useRef(live);
  React.useLayoutEffect(() => {
    now.current = live;
  });

  const find = (i: number | null) =>
    i === null
      ? null
      : (book.current?.querySelector<HTMLElement>(`:scope > [data-side-no="${i}"]`) ?? null);
  /** Puts everything that lies flat where the leaves in the air leave it. */
  const show = React.useCallback((move: Move) => {
    const e = book.current;
    if (!e) return;
    const { plan: p, two: pair, covers: bound, w: wide } = now.current;
    const end = p.sides.length - 1;
    const left = p.at(move.left)[0];
    const right = p.at(move.right)[1];
    const opened = pair && bound;
    for (const s of e.querySelectorAll<HTMLElement>(":scope > [data-side-no]")) {
      const i = Number(s.dataset.sideNo);
      const isLeft = pair && i % 2 === 1;
      const flat = i === left || i === right;
      // The inside of a cover stays under the pages on it.
      const board =
        opened && ((i === 1 && move.left > 0) || (i === end - 1 && move.right < p.last));
      s.style.zIndex =
        flat && !(board && i !== left && i !== right) ? (board ? "1" : "3") : board ? "1" : "0";
      // A page that waits lies under one that is open. Never clear or hidden: the browser would drop its picture, and the
      // page would be bare for a moment when it comes.
      const alone = !flat && !board && pair && (isLeft ? left === null : right === null);
      const by = s.dataset.kind === "page" || s.dataset.kind === "blank" ? wide : wide + BOARD;
      s.style.transform = alone
        ? `translateX(${isLeft ? by : -by}px) scale(0.97)`
        : "translateX(0px)";
    }
    const total = Math.max(1, p.last - p.first);
    const done =
      move.stops.reduce(
        (sum, stop, i) =>
          sum + (i ? (stop - (move.stops[i - 1] ?? stop)) * (move.over[i - 1] ?? 0) : stop),
        0,
      ) - p.first;
    for (const s of ["left", "right"] as const) {
      const cast = casts.current[s];
      const { reach, dark } = move.shadows[s];
      if (cast) {
        cast.style.transform = `scaleX(${reach.toFixed(4)})`;
        // Beside a closed book there is no page for the shadow to fall on.
        cast.style.opacity = pair && (s === "left" ? left : right) === null ? "0" : dark.toFixed(3);
      }
      const block = blocks.current[s];
      const part = s === "left" ? done / total : 1 - done / total;
      const there =
        s === "left"
          ? move.left > (opened ? 1 : bound ? 0 : p.first - 1)
          : move.right < (opened ? p.last - 1 : bound ? p.last : p.last + 1);
      if (block)
        block.style.transform = `scaleX(${there ? Math.max(0.12, Math.min(1, part)).toFixed(3) : 0})`;
    }
    /** Something each view has, between two of them as far as the leaves are. */
    const between = (of: (view: number) => number) =>
      move.stops.reduce(
        (sum, stop, i) =>
          sum +
          (i ? (of(stop) - of(move.stops[i - 1] ?? stop)) * (move.over[i - 1] ?? 0) : of(stop)),
        0,
      );
    // A closed book stands in the middle, and slides to one side as its cover opens.
    const at = between((v) => (!opened ? 0 : v === 0 ? -wide / 2 : v === p.last ? wide / 2 : 0));
    e.style.transform = `translateX(${at.toFixed(2)}px)`;
    const { left: l, right: r } = grounds.current;
    // Only under a cover that nearly lies: beside it one would see where the shadow is cut.
    const near = (part: number) => Math.max(0, part * 4 - 3).toFixed(3);
    if (l) l.style.opacity = near(between((v) => (opened && v === 0 ? 0 : 1)));
    if (r) r.style.opacity = near(between((v) => (opened && v === p.last ? 0 : 1)));
  }, []);

  /** Whether the pages of a view are in the document. */
  const there = (v: number) =>
    v >= plan.first && v <= plan.last && plan.at(v).every((i) => i === null || find(i));
  /** Makes sure that the pages of these views are there before a leaf needs them. */
  const bring = (views: readonly number[]) => {
    if (views.every((v) => near.includes(v))) return;
    flushSync(() => setNear((old) => [...new Set([...old, ...views])]));
  };
  React.useLayoutEffect(() => {
    if (!width || !host.current) return;
    const t = new PageTurner(now.current.view, {
      host: host.current,
      pieces: two ? 11 : 9,
      faces: (from, to) => {
        const front = find(plan.at(from)[1]);
        const back = two ? find(plan.at(to)[0]) : null;
        const kind = plan.sides[plan.at(from)[1] ?? -1]?.kind;
        const other = two ? plan.sides[plan.at(to)[0] ?? -1]?.kind : undefined;
        const spare = blank.current as HTMLElement;
        return {
          front: front ?? spare,
          back: back ?? spare,
          rigid: kind === "cover" || other === "cover",
        };
      },
      show,
      onMoment: (m) => {
        now.current.onMoment?.(m);
        // The pages round the open ones come once a leaf lies down.
        if (m === "land" && !t.moving) asks.current.clear();
        if (m === "land" && !t.moving)
          React.startTransition(() => setNear([t.view - 1, t.view, t.view + 1]));
      },
    });
    turner.current = t;
    t.land();
    const v = now.current.view;
    React.startTransition(() => setNear([v - 1, v, v + 1]));
    return () => {
      t.stop();
      turner.current = null;
    };
    // A book of another size is laid down anew.
  }, [plan, two, w, h, width > 0, show]);
  // After every draw: new pages take their places, and the leaves beside them are printed while nothing happens.
  const ahead = React.useRef(() => {});
  React.useLayoutEffect(() => {
    ahead.current = () => !calm && turner.current?.prepare(there);
  });
  React.useLayoutEffect(() => {
    const t = turner.current;
    if (!t || t.moving) return;
    t.land(view);
    ahead.current();
  }, [near, view, plan, two, w, h, width > 0]);
  // What was printed is thrown away when something on a page changes, and done again once it is quiet.
  React.useEffect(() => {
    const e = book.current;
    if (!e || typeof MutationObserver === "undefined") return;
    let later: ReturnType<typeof setTimeout> | undefined;
    const changed = () => {
      turner.current?.forget();
      clearTimeout(later);
      later = setTimeout(() => ahead.current(), 300);
    };
    const o = new MutationObserver((list) => {
      const onPage = ({ target }: MutationRecord) => {
        const side = (target instanceof Element ? target : target.parentElement)?.closest(
          "[data-side-no]",
        );
        // The copies on the leaves have the mark as well.
        return !!side && side !== target && side.parentElement === e;
      };
      if (list.some(onPage)) changed();
    });
    o.observe(e, { subtree: true, childList: true, characterData: true, attributes: true });
    e.addEventListener("change", changed);
    return () => {
      o.disconnect();
      e.removeEventListener("change", changed);
      clearTimeout(later);
    };
  }, []);

  /** Whether the pages of a view are there. If not, they come as soon as there is time, and nothing waits for them. */
  const ready = (v: number) => {
    if (there(v)) return true;
    if (!asks.current.has(v)) {
      asks.current.add(v);
      React.startTransition(() => setNear((old) => [...old, v]));
    }
    return false;
  };
  const tell = (v: number) => {
    const p = pageOf(v);
    setPage(p);
    if (calm || !turner.current) setNear([v - 1, v, v + 1]);
    onPageChange?.(p);
  };
  /** Someone does something else before the last pages came by: then they lie there at once. */
  const settle = () => {
    const t = turner.current;
    if (!t?.riffling) return;
    bring([t.view]);
    t.land();
  };
  const can = (dir: 1 | -1) => {
    const v = (turner.current?.view ?? view) + dir;
    return v >= plan.first && v <= plan.last;
  };
  const step = (dir: 1 | -1, corner?: number) => {
    const t = turner.current;
    if (!can(dir)) return;
    // Not measured yet: there is nothing to turn, so the pages are simply there.
    if (!t) return tell(view + dir);
    const to = t.view + dir;
    if (calm) {
      bring([to]);
      t.land(to);
    } else t.press(dir, ready, corner);
    tell(to);
  };
  const goTo = (to: number) => {
    const t = turner.current;
    settle();
    if (to === (t?.view ?? view) || to < plan.first || to > plan.last) return;
    if (!t) return tell(to);
    if (Math.abs(to - t.view) === 1) return step(to > t.view ? 1 : -1);
    if (calm) {
      bring([to]);
      t.land(to);
      return tell(to);
    }
    // Page by page: all of them at once would hold up the first leaf.
    t.riffle(wayTo(t.view, to), ready);
    tell(to);
  };
  // The page was changed from outside.
  React.useEffect(() => {
    if (asked === undefined || asked === now.current.page) return;
    const to = viewOf(asked);
    // Not while React is drawing.
    const later = setTimeout(() => goTo(to));
    return () => clearTimeout(later);
  }, [asked]);

  const placeOf = (e: React.PointerEvent) => {
    const r = book.current?.getBoundingClientRect() ?? new DOMRect();
    const spine = two ? r.left + r.width / 2 : r.left;
    return { x: e.clientX - spine, y: (e.clientY - r.top) / Math.max(1, r.height) };
  };
  const hand = {
    onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => {
      noClick.current = false;
      if (e.button !== 0 || !e.isPrimary || drag.current) return;
      const { x, y } = placeOf(e);
      if (y < -0.02 || y > 1.02 || Math.abs(x) > w + BOARD) return;
      drag.current = {
        id: e.pointerId,
        x: e.clientX,
        y,
        from: x < 0 ? -1 : 1,
        edge: Math.abs(x) > w - 46,
        moved: false,
        held: false,
      };
    },
    onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => {
      const t = turner.current;
      const d = drag.current;
      if (!t) return;
      if (!d) {
        if (e.pointerType !== "mouse" || calm) return;
        const { x, y } = placeOf(e);
        const over =
          x > w - 52 && x < w + BOARD && Math.abs(y - 0.5) > 0.2 && Math.abs(y - 0.5) < 0.52;
        // The leaves are printed for the corner the hand is near to.
        if (Math.abs(y - 0.5) > 0.1 && t.lean(y < 0.5)) ahead.current();
        if (over === peeking.current || (over && (t.moving || !can(1)))) return;
        peeking.current = over;
        if (over) bring([t.view, t.view + 1]);
        t.peek(over, y < 0.5 ? -1 : 1);
        return;
      }
      if (d.id !== e.pointerId) return;
      if (e.pointerType === "mouse" && !e.buttons) return letGo(true);
      const gone = e.clientX - d.x;
      if (!d.moved) {
        if (Math.abs(gone) < SLOP) return;
        d.moved = true;
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // A pointer the browser no longer follows; the pull works without.
        }
        const dir = gone < 0 ? 1 : -1;
        settle();
        if (calm || !can(dir)) return;
        const at = placeOf(e);
        const start = at.x - gone;
        // The point under the hand stays there. A leaf that is not under the hand moves as far as the hand does.
        const mine = dir > 0 ? start > 0 : two && start < 0;
        const s = mine ? Math.min(1, Math.max(0.35, Math.abs(start) / w)) : 1;
        const [x0, base] = [d.x, placeOf(e).x - e.clientX];
        const gain = two ? 1.25 : 2;
        bring([t.view, t.view + dir]);
        t.hold(
          dir,
          s,
          (d.y - 0.5) * 2,
          (x) => (mine ? x + base : dir * w + (x - x0) * gain),
          e.clientX,
        );
        d.held = true;
        d.from = dir;
        if (grip.current) grip.current.style.pointerEvents = "auto";
      }
      if (d.held) t.follow(e.clientX);
    },
    onPointerUp: (e: React.PointerEvent<HTMLDivElement>) => {
      const d = drag.current;
      if (!d || d.id !== e.pointerId) return;
      if (!d.moved) {
        drag.current = null;
        // A click on the outer edge turns; anywhere else it belongs to what is on the page.
        const shut = covers && (view === plan.first || view === plan.last);
        if (
          (d.edge || shut) &&
          !(e.target as HTMLElement).closest("a,button,input,select,textarea,[role=button]")
        )
          step(d.from, (d.y - 0.5) * 2);
        return;
      }
      noClick.current = true;
      setTimeout(() => (noClick.current = false), 60);
      if (calm && Math.abs(e.clientX - d.x) > w * 0.15) step(e.clientX < d.x ? 1 : -1);
      letGo(false);
    },
    onPointerCancel: () => letGo(true),
    onPointerLeave: () => {
      if (peeking.current) turner.current?.peek(false);
      peeking.current = false;
    },
    onClickCapture: (e: React.MouseEvent) => {
      if (!noClick.current) return;
      noClick.current = false;
      e.preventDefault();
      e.stopPropagation();
    },
    onDragStart: (e: React.DragEvent) => e.preventDefault(),
  };
  const letGo = (cancel: boolean) => {
    const d = drag.current;
    drag.current = null;
    if (grip.current) grip.current.style.pointerEvents = "none";
    if (d?.held && turner.current?.release(cancel)) tell(turner.current.view);
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (
      e.defaultPrevented ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      (e.target as HTMLElement).closest(
        "input,textarea,select,[role=combobox],[role=listbox],[contenteditable=true]",
      )
    )
      return;
    const to = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key];
    if (to) step(to as 1 | -1);
    else if (e.key === "Home") goTo(plan.first);
    else if (e.key === "End") goTo(plan.last);
    else return;
    e.preventDefault();
  };

  // What is in the document: the open views, those beside them, and the insides of the covers, which lie under all.
  const drawn = new Set<number>(covers && two ? [1, plan.sides.length - 2] : []);
  // A riffle asks for its pages one after the other, the last ones too.
  const seenNow = turner.current?.riffling ? near : [...near, view];
  for (const v of seenNow)
    for (const i of plan.at(v)) if (i !== null && i >= 0 && i < plan.sides.length) drawn.add(i);
  const open = new Set<number | null>(plan.at(view));
  const inside = "color-mix(in oklab, var(--cover) 16%, var(--card))";
  const side = (i: number) => {
    const s = plan.sides[i];
    if (!s) return null;
    const isLeft = two && i % 2 === 1;
    const front = s.key === "front" || s.key === "in-front";
    const hard = s.kind === "cover" || s.kind === "inside";
    const round = hard ? 9 : 6;
    return (
      <div
        key={s.key}
        data-side-no={i}
        data-kind={s.kind}
        inert={!open.has(i)}
        aria-hidden={!open.has(i) || s.kind === "inside" || undefined}
        className="absolute flex overflow-hidden bg-card text-card-foreground will-change-transform"
        style={{
          width: hard ? w + BOARD : w,
          height: hard ? h + BOARD * 2 : h,
          top: hard ? -BOARD : 0,
          left: isLeft ? (hard ? -BOARD : 0) : two ? w : 0,
          borderRadius: isLeft ? `${round}px 2px 2px ${round}px` : `2px ${round}px ${round}px 2px`,
          background: hard ? `${CLOTH}, var(--cover)` : undefined,
        }}
      >
        {s.kind === "cover" && (
          <>
            <div className="relative flex min-w-0 flex-1 flex-col" style={{ color: coverInk }}>
              {front ? cover : backCover}
            </div>
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0"
              style={{ background: hinge(front || !two ? 90 : 270) }}
            />
          </>
        )}
        {s.kind === "inside" && (
          <span
            className="absolute"
            style={{
              top: BOARD,
              bottom: BOARD,
              left: isLeft ? BOARD : 0,
              right: isLeft ? 0 : BOARD,
              background: `radial-gradient(circle,color-mix(in oklab,var(--cover) 30%,var(--card)) 1.5px,#0000 2px) 0 0/16px 16px,${inside}`,
            }}
          />
        )}
        {s.kind === "page" && (
          <>
            {/* Under the page, so that a picture that fills it covers the number. */}
            <span
              data-page-no
              className={cn(
                "pointer-events-none absolute bottom-2.5 text-[11px] font-semibold text-muted-foreground tabular-nums",
                isLeft ? "left-4" : "right-4",
              )}
            >
              {s.number}
            </span>
            <div className="relative flex min-w-0 flex-1 flex-col">
              {pages[(s.number ?? 1) - 1]}
            </div>
          </>
        )}
        {!hard && (
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background: `linear-gradient(${isLeft ? 270 : 90}deg,rgb(20 12 8/0.2),rgb(20 12 8/0.07) 4%,rgb(20 12 8/0.02) 11%,#0000 17%)`,
              boxShadow: `inset ${isLeft ? "1px" : "-1px"} 0 0 rgb(20 12 8/0.09)`,
            }}
          />
        )}
      </div>
    );
  };
  const seen = plan.at(view).flatMap((i) => (i === null ? [] : (plan.sides[i]?.number ?? [])));
  const words = seen.length
    ? `Page ${seen.join(" and ")} of ${count}`
    : view === plan.first
      ? "Front cover"
      : "Back cover";
  const upTo = seen.length ? Math.max(...seen) : view === plan.first ? 0 : count;
  const section = sections?.filter((s) => s.page <= upTo).at(-1);
  // A page that comes up stands out above and below its place.
  const room = Math.ceil(h * 0.075) + BOARD + 4;
  return (
    <div
      ref={root}
      data-slot="flip-book"
      role="group"
      aria-roledescription="book"
      aria-label={label}
      className={cn("flex w-full min-w-0 flex-col items-center gap-3 select-none", className)}
      style={
        { "--cover": coverColor, "--page-w": `${w}px`, "--page-h": `${h}px` } as React.CSSProperties
      }
      onKeyDown={onKeyDown}
      {...props}
    >
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- the arrows turn the pages from here */}
      <div
        tabIndex={0}
        aria-label={`${label}, ${words}. Arrow keys turn the pages.`}
        role="group"
        {...hand}
        className={cn("relative w-full cursor-grab touch-pan-y", !two && "overflow-x-clip", focus)}
        style={{ height: h + room * 2 }}
      >
        {/* The closed hand. On the book itself it would be handed down to every page and cost a frame. */}
        <span
          ref={grip}
          aria-hidden
          className="pointer-events-none absolute inset-0 z-20 cursor-grabbing"
        />
        <div
          ref={book}
          className="absolute will-change-transform"
          style={{
            width: two ? w * 2 : w,
            height: h,
            top: room,
            left: two ? `calc(50% - ${w}px)` : `calc(50% - ${w / 2}px)`,
            visibility: width ? undefined : "hidden",
          }}
        >
          {(two ? (["left", "right"] as const) : (["right"] as const)).map((s) => (
            <span
              key={s}
              aria-hidden
              ref={(e) => {
                grounds.current[s] = e;
              }}
              className="absolute z-0 rounded-[10px]"
              style={{
                top: h * 0.03,
                bottom: -6,
                left: two ? (s === "left" ? 6 : w) : 2,
                width: two ? w - 6 : w - 4,
                boxShadow: "0 14px 26px rgb(30 20 14/0.28)",
              }}
            />
          ))}
          {[...drawn].sort((a, b) => a - b).map(side)}
          {(["left", "right"] as const).map(
            (s) =>
              (two || s === "right") && (
                <React.Fragment key={s}>
                  {/* The edges of the pages that lie on this side. */}
                  <span
                    aria-hidden
                    ref={(e) => {
                      blocks.current[s] = e;
                    }}
                    className="absolute z-2"
                    style={{
                      top: 1,
                      height: h - 2,
                      width: 5,
                      [s === "left" ? "right" : "left"]: "100%",
                      transformOrigin: s === "left" ? "100% 0" : "0 0",
                      borderRadius: s === "left" ? "3px 0 0 3px" : "0 3px 3px 0",
                      background:
                        "repeating-linear-gradient(90deg,var(--card) 0 1px,color-mix(in oklab,var(--card) 72%,#5b4a3c) 1px 1.7px)",
                    }}
                  />
                  <span
                    aria-hidden
                    className="pointer-events-none absolute top-0 z-4 overflow-hidden"
                    style={{ width: w, height: h, left: s === "left" ? 0 : two ? w : 0 }}
                  >
                    <span
                      ref={(e) => {
                        casts.current[s] = e;
                      }}
                      className="absolute inset-0 opacity-0 will-change-[transform,opacity]"
                      style={{
                        transformOrigin: s === "left" ? "100% 0" : "0 0",
                        background: `linear-gradient(${s === "left" ? 270 : 90}deg,rgb(18 10 6/0.36),rgb(18 10 6/0.3) 62%,rgb(18 10 6/0.13) 84%,#0000)`,
                      }}
                    />
                  </span>
                </React.Fragment>
              ),
          )}
          {/* What is on the back of a page when only one is shown: nothing. */}
          <div
            className="invisible absolute top-0 -z-1 overflow-hidden"
            style={{ width: w, height: h, left: 0 }}
          >
            <div ref={blank} className="absolute inset-0 bg-card" />
          </div>
          <div
            aria-hidden
            className="pointer-events-none absolute top-0 z-5"
            style={{
              left: two ? w : 0,
              width: w,
              height: h,
              perspective: EYE,
              perspectiveOrigin: "0% 46%",
            }}
          >
            <div ref={host} className="absolute inset-0 [transform-style:preserve-3d]" />
          </div>
          {tabs?.map((s, i) => {
            const passed = viewOf(s.page) <= view && view < plan.last;
            const shut = covers && (view === plan.first || view === plan.last);
            return (
              <button
                key={s.label}
                type="button"
                tabIndex={shut ? -1 : undefined}
                aria-current={section === s ? "true" : undefined}
                onClick={() => goTo(viewOf(s.page))}
                className={cn(
                  "absolute -z-1 flex w-9 cursor-pointer items-center justify-center text-[11px] font-bold text-white transition-[translate,opacity] duration-[calc(var(--m-box)*1.4)] ease-(--ease) motion-reduce:transition-none",
                  passed
                    ? "rounded-l-md [writing-mode:sideways-lr]"
                    : "rounded-r-md [writing-mode:vertical-rl]",
                  focus,
                )}
                style={{
                  top: 16 + (i * (h - 32)) / tabs.length,
                  height: (h - 32) / tabs.length - 6,
                  [passed ? "right" : "left"]: "calc(100% - 4px)",
                  translate: shut
                    ? passed
                      ? "24px 0"
                      : "-24px 0"
                    : section === s
                      ? "0 0"
                      : passed
                        ? "5px 0"
                        : "-5px 0",
                  opacity: shut ? 0 : 1,
                  pointerEvents: shut ? "none" : undefined,
                  background: s.color ?? "color-mix(in oklab, var(--cover) 82%, black)",
                }}
              >
                <span className={cn("max-h-full truncate", passed ? "pr-1" : "pl-1")}>
                  {s.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
      <div className="flex max-w-full items-center gap-2">
        <IconButton
          variant="outline"
          label="Page back"
          disabled={view <= plan.first}
          onClick={() => step(-1)}
        >
          <IconChevronLeft />
        </IconButton>
        {sections && !tabs && (
          <SelectField
            aria-label="Part of the book"
            className="w-36 max-sm:w-28"
            value={section?.label ?? ""}
            placeholder="Cover"
            onValueChange={(l) => {
              const s = sections.find((x) => x.label === l);
              if (s) goTo(viewOf(s.page));
            }}
            options={sections.map((s) => ({ value: s.label, label: s.label }))}
          />
        )}
        <span
          aria-live="polite"
          className="min-w-36 text-center max-sm:min-w-24 text-(length:--fs-small) font-semibold text-muted-foreground tabular-nums"
        >
          {words}
        </span>
        <IconButton
          variant="outline"
          label="Page on"
          disabled={view >= plan.last}
          onClick={() => step(1)}
        >
          <IconChevronRight />
        </IconButton>
      </div>
    </div>
  );
}

/** What is stamped on a cover: a title, a line under it, a picture. */
export function BookCover({
  title,
  note,
  children,
  className,
}: {
  title: string;
  note?: string;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      data-slot="book-cover"
      className={cn("flex flex-1 flex-col gap-4 p-[9%] pl-[14%]", className)}
    >
      <div className="min-h-0 flex-1">{children}</div>
      <div>
        <p className="font-heading text-[clamp(20px,2.1em,34px)] leading-[1.05] font-extrabold tracking-tight text-balance">
          {title}
        </p>
        {note && <p className="mt-1.5 text-sm font-semibold opacity-85">{note}</p>}
      </div>
    </div>
  );
}
/** A page with a heading, room at its edges and at the foot for its number. */
export function BookPage({
  title,
  note,
  children,
  level = 3,
  className,
}: {
  title?: string;
  note?: string;
  children?: React.ReactNode;
  /** Which heading the title is among those of your page. */
  level?: 2 | 3 | 4 | 5 | 6;
  className?: string;
}) {
  const Heading = `h${level}` as const;
  return (
    <div
      data-slot="book-page"
      className={cn("flex min-h-0 flex-1 flex-col gap-3 p-4 pb-8", className)}
    >
      {title && (
        <div className="flex items-baseline justify-between gap-3">
          <Heading className="truncate font-heading text-sm font-extrabold">{title}</Heading>
          {note && (
            <span className="shrink-0 text-xs font-semibold text-muted-foreground tabular-nums">
              {note}
            </span>
          )}
        </div>
      )}
      {children}
    </div>
  );
}
/** Places on a page, as many as fit in columns and rows. Those without a child stay empty and are still drawn. */
export function BookSlots({
  columns = 2,
  rows = 2,
  ratio = 5 / 7,
  start = 1,
  children,
}: {
  columns?: number;
  rows?: number;
  /** Width of a place for a height of 1. */
  ratio?: number;
  /** The number of the first place. */
  start?: number;
  /** `null` for a place that is still empty. */
  children?: React.ReactNode;
}) {
  const all = Array.isArray(children) ? (children.flat() as React.ReactNode[]) : [children];
  return (
    <ul
      className="grid min-h-0 flex-1 list-none place-content-evenly place-items-center gap-2"
      style={{
        gridTemplateColumns: `repeat(${columns}, min(calc((var(--page-w) - 32px - ${(columns - 1) * 8}px) / ${columns}), calc((var(--page-h) - 92px - ${(rows - 1) * 8}px) / ${rows} * ${ratio})))`,
      }}
    >
      {Array.from({ length: columns * rows }, (_, i) => {
        const child = all[i];
        const there = child !== null && child !== undefined && child !== false;
        return (
          <li key={i} className="relative w-full" style={{ aspectRatio: ratio }}>
            {there ? (
              child
            ) : (
              <span className="flex size-full items-center justify-center rounded-[6%] border-2 border-dashed border-border text-sm font-bold text-muted-foreground tabular-nums">
                <span className="sr-only">Empty place </span>
                {start + i}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
