"use client";
import { IconArrowBackUp, IconX } from "@tabler/icons-react";
import { cn } from "cn";
import * as React from "react";
import { useWidth } from "@/registry/paradise/hooks/use-width";
import { useDrag } from "@/registry/paradise/lib/drag";
import { focus } from "@/registry/paradise/lib/look";
import { calm } from "@/registry/paradise/lib/spring";
import { Springs } from "@/registry/paradise/lib/springs";
import { Button } from "@/registry/paradise/ui/button";

export type BinItem = {
  id: string;
  /** Read aloud. */
  name: string;
  node: React.ReactNode;
};
export type BinMoment = "lift" | "open" | "in" | "shut" | "out";
/** The bin as it is drawn, and where its rim is in it. */
const BIN = { w: 124, h: 152, rim: 42 };
/** Air above the bin for a lid that stands open. */
const AIR = 84;
const GAP = 14;
const LIE = { stiffness: 260, damping: 25 };
const HAND = { stiffness: 900, damping: 56 };
const LID = { stiffness: 230, damping: 24 };
/** How far the lid stands open for something this many pixels from the rim, 0 to 1. */
export const lidAt = (far: number) => Math.max(0, Math.min(1, 1 - (far - 90) / 130));
/** Where each of `n` things lies when `w` pixels are there: in rows, each row in the middle. */
export function rowsOf(n: number, w: number, [iw, ih]: readonly [number, number]) {
  const cols = Math.max(1, Math.floor((w + GAP) / (iw + GAP)));
  const rows = Math.ceil(n / cols);
  return {
    rows,
    places: Array.from({ length: n }, (_, i) => {
      const row = Math.floor(i / cols);
      const here = Math.min(cols, n - row * cols);
      return {
        x: (w - (here * (iw + GAP) - GAP)) / 2 + (i - row * cols) * (iw + GAP),
        y: row * (ih + GAP),
      };
    }),
  };
}

/**
 * Things one throws away by hand. The lid of the bin opens as you come near, what you let go falls in behind its front, and the
 * others close up. The last one can be taken out again. Every thing has a button as well, Delete works on it, and Ctrl+Z
 * takes it back.
 */
export function DragToBin({
  label,
  items,
  cell = [92, 92],
  empty = "Nothing left",
  onRemove,
  onRestore,
  onMoment,
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  label: string;
  /** All of them. Those in the bin may stay in the list. */
  items: readonly BinItem[];
  /** Width and height of one, in pixels. */
  cell?: readonly [number, number];
  empty?: React.ReactNode;
  /** It has fallen in. */
  onRemove?: (id: string) => void;
  onRestore?: (id: string) => void;
  onMoment?: (moment: BinMoment) => void;
}) {
  const root = React.useRef<HTMLDivElement>(null);
  const width = useWidth(root) || 640;
  const [gone, setGone] = React.useState<readonly string[]>([]);
  const left = items.filter((i) => !gone.includes(i.id));
  const [iw, ih] = cell;
  const { places } = rowsOf(left.length, width, cell);
  // The bin stays where it is when a row gets empty.
  const high = rowsOf(items.length, width, cell).rows * (ih + GAP) + AIR;
  const rim = { x: width / 2, y: high + BIN.rim };
  const lid = React.useRef<SVGGElement>(null);
  const body = React.useRef<HTMLDivElement>(null);
  const behind = React.useRef<HTMLDivElement>(null);
  const tell = React.useRef(onMoment);
  React.useLayoutEffect(() => {
    tell.current = onMoment;
  });
  const [bin] = React.useState(
    () =>
      new Springs({ open: 0, press: 0 }, LID, ({ open, press }) => {
        if (lid.current) lid.current.style.transform = `rotate(${(open * 104).toFixed(2)}deg)`;
        const t = `scale(${(1 + press * 0.05).toFixed(4)},${(1 - press * 0.07).toFixed(4)})`;
        if (body.current) body.current.style.transform = t;
        if (behind.current) behind.current.style.transform = t;
      }),
  );
  React.useEffect(() => () => bin.stop(), [bin]);
  const near = (open: number) => {
    if (open > 0.5 && bin.goal.open <= 0.5) tell.current?.("open");
    if (open <= 0.5 && bin.goal.open > 0.5) tell.current?.("shut");
    bin.to({ open, press: 0 });
  };
  const next = React.useRef<string | null>(null);
  const drop = (id: string) => {
    if (gone.includes(id)) return;
    // The keyboard goes on with the one that comes after it, or with the button that takes it back.
    if (root.current?.contains(document.activeElement)) {
      const i = left.findIndex((x) => x.id === id);
      next.current = (left[i + 1] ?? left[i - 1])?.id ?? "";
    }
    setGone([...gone, id]);
  };
  const back = () => {
    const id = gone.at(-1);
    if (id === undefined) return;
    if (gone.length === 1) next.current = id;
    setGone(gone.slice(0, -1));
    onRestore?.(id);
  };
  React.useLayoutEffect(() => {
    const id = next.current;
    next.current = null;
    if (id === null) return;
    const all = Array.from(root.current?.querySelectorAll<HTMLElement>("[data-throw]") ?? []);
    (
      all.find((e) => e.dataset.throw === id) ??
      root.current?.querySelector<HTMLElement>("[data-back]")
    )?.focus();
  }, [gone]);
  const last = gone.at(-1);
  const name = last === undefined ? undefined : items.find((i) => i.id === last)?.name;
  return (
    <div
      ref={root}
      data-slot="drag-to-bin"
      role="group"
      aria-label={label}
      className={cn("flex w-full min-w-0 flex-col items-center gap-3 select-none", className)}
      onKeyDown={(e) => {
        if (e.key !== "z" || !(e.ctrlKey || e.metaKey) || !gone.length) return;
        e.preventDefault();
        back();
      }}
      {...props}
    >
      <div className="relative isolate w-full" style={{ height: high + BIN.h }}>
        {!left.length && (
          <p
            className="absolute inset-x-0 grid place-items-center text-muted-foreground"
            style={{ top: 0, height: high - AIR }}
          >
            {empty}
          </p>
        )}
        <div
          ref={behind}
          aria-hidden
          className="absolute left-1/2 z-1 origin-bottom"
          style={{ top: high, width: BIN.w, height: BIN.h, marginLeft: -BIN.w / 2 }}
        >
          <svg viewBox="0 0 124 152" className="block size-full">
            <ellipse cx="62" cy="42" rx="46" ry="9" fill="#17131c" />
          </svg>
        </div>
        <ul aria-label={label} className="contents list-none">
          {items.map((it) => {
            const i = left.indexOf(it);
            return (
              <Thing
                key={it.id}
                item={it}
                gone={i < 0}
                at={places[i] ?? { x: rim.x - iw / 2, y: 0 }}
                cell={cell}
                rim={rim}
                onNear={near}
                onDrop={() => drop(it.id)}
                onLift={() => tell.current?.("lift")}
                onOut={() => tell.current?.("out")}
                onIn={() => {
                  tell.current?.("in");
                  near(0);
                  bin.to({}, { kick: { press: 14 } });
                  onRemove?.(it.id);
                }}
              />
            );
          })}
        </ul>
        <div
          ref={body}
          aria-hidden
          className="pointer-events-none absolute left-1/2 z-8 origin-bottom"
          style={{ top: high, width: BIN.w, height: BIN.h, marginLeft: -BIN.w / 2 }}
        >
          <svg viewBox="0 0 124 152" className="block size-full overflow-visible text-foreground">
            <g fill="color-mix(in oklab,currentColor 62%,var(--background))">
              <path d="M16 42A46 9 0 0 0 108 42L101 142Q100 150 92 150H32Q24 150 23 142Z" />
            </g>
            {/* Ribs, and a belt where a hand takes it. */}
            <g
              stroke="color-mix(in oklab,currentColor 82%,var(--background))"
              strokeWidth="4"
              strokeLinecap="round"
              fill="none"
            >
              <path d="M40 72 43 134M62 74V136M84 72 81 134" />
              <path d="M17 47A46 9 0 0 0 107 47" strokeWidth="5" />
            </g>
            <g ref={lid} style={{ transformOrigin: "110px 40px" }}>
              <path
                d="M50 25V21Q50 16 55 16H69Q74 16 74 21V25"
                fill="none"
                stroke="color-mix(in oklab,currentColor 82%,var(--background))"
                strokeWidth="5"
              />
              <path
                d="M11 40Q14 25 62 24 110 25 113 40 113 45 108 46.500 62 57.500 16 46.500 11 45 11 40Z"
                fill="color-mix(in oklab,currentColor 82%,var(--background))"
              />
            </g>
          </svg>
        </div>
      </div>
      <div className="flex min-h-11 flex-wrap items-center justify-center gap-x-3 gap-y-1">
        <p aria-live="polite" className="text-(length:--fs-small) text-muted-foreground">
          {name === undefined
            ? `${left.length} to sort`
            : `${name} is in the bin. ${left.length} left.`}
        </p>
        {last !== undefined && (
          <Button data-back="" size="sm" variant="outline" onClick={back}>
            <IconArrowBackUp aria-hidden />
            Take it back
          </Button>
        )}
      </div>
    </div>
  );
}
function Thing({
  item,
  gone,
  at,
  cell: [w, h],
  rim,
  onNear,
  onDrop,
  onLift,
  onIn,
  onOut,
}: {
  item: BinItem;
  gone: boolean;
  /** Its place among the others, and the middle of the rim of the bin. */
  at: { x: number; y: number };
  cell: readonly [number, number];
  rim: { x: number; y: number };
  onNear: (open: number) => void;
  onDrop: () => void;
  onLift: () => void;
  onIn: () => void;
  onOut: () => void;
}) {
  const el = React.useRef<HTMLLIElement>(null);
  // It is small enough for the rim, and is seen to pass it.
  const small = Math.min(0.62, 74 / Math.hypot(w, h) + 0.12);
  const over = { x: rim.x - w / 2, y: rim.y - h / 2 - (h * small) / 2 - 16 };
  const inside = { x: over.x, y: rim.y - h / 2 + (h * small) / 2 + 24 };
  // over: in the air on its way to the rim. fall: behind the front of the bin. rise: on its way out.
  const way = React.useRef<"lies" | "held" | "over" | "fall" | "in" | "rise">("lies");
  const now = React.useRef({ over, inside, at, onIn, onNear, onOut });
  React.useLayoutEffect(() => {
    now.current = { over, inside, at, onIn, onNear, onOut };
  });
  const layer = (z: number) => {
    if (!el.current) return;
    el.current.style.zIndex = String(z);
    // Its button is out of the way while it is in the air.
    el.current.toggleAttribute("data-air", z !== 5);
  };
  const [m] = React.useState(
    () =>
      new Springs({ ...at, scale: 1, turn: 0, there: 1 }, LIE, (s) => {
        const e = el.current;
        if (!e) return;
        e.style.transform = `translate3d(${s.x.toFixed(2)}px,${s.y.toFixed(2)}px,0) rotate(${s.turn.toFixed(2)}deg) scale(${s.scale.toFixed(4)})`;
        e.style.opacity = s.there.toFixed(3);
        const n = now.current;
        if (way.current === "over" && Math.hypot(s.x - n.over.x, s.y - n.over.y) < 9) {
          way.current = "fall";
          layer(6);
          m.to(
            { x: n.inside.x, y: n.inside.y, turn: 24, scale: small },
            { set: { stiffness: 130, damping: 19 }, kick: { turn: 90 } },
          );
        } else if (way.current === "fall" && s.y > n.inside.y - 7) {
          way.current = "in";
          m.to({ there: 0 }, { now: true });
          n.onIn();
        } else if (way.current === "rise" && s.y < n.over.y + 6) {
          way.current = "lies";
          layer(7);
          n.onNear(0);
          m.to({ ...n.at, scale: 1, turn: 0 }, { set: LIE, rest: () => layer(5) });
        }
      }),
  );
  React.useLayoutEffect(() => m.draw(), [m]);
  React.useEffect(() => () => m.stop(), [m]);
  /** The bin stands still unless the room gets wider. Then everything is at its place at once, as on the first day. */
  const stood = React.useRef<number | null>(null);
  React.useLayoutEffect(() => {
    const first = stood.current === null;
    const fresh = stood.current !== rim.x;
    stood.current = rim.x;
    const away = way.current !== "lies" && way.current !== "held" && way.current !== "rise";
    if (gone) {
      if (away && !fresh) return;
      if (fresh || calm()) {
        way.current = "in";
        m.to({ ...inside, there: 0, scale: small }, { now: true });
        if (!first && !away) onIn();
        return;
      }
      way.current = "over";
      layer(9);
      onNear(1);
      m.to({ ...over, scale: small, turn: 0, there: 1 }, { set: { stiffness: 190, damping: 22 } });
      return;
    }
    if (away) {
      onOut();
      if (calm()) {
        way.current = "lies";
        m.to({ ...at, scale: 1, turn: 0, there: 1 }, { now: true });
        return;
      }
      // Still above the rim it just turns round.
      const up = way.current === "over";
      way.current = "rise";
      if (way.current === "rise" && m.at.there < 1) m.at.there = m.goal.there = 1;
      onNear(1);
      if (!up) layer(6);
      m.to({ x: over.x, y: over.y - 8, turn: -8 }, { set: { stiffness: 170, damping: 21 } });
      return;
    }
    if (way.current === "lies") m.to({ ...at, scale: 1, turn: 0 }, { set: LIE, now: fresh });
  }, [gone, at.x, at.y, rim.x, rim.y]);
  const from = React.useRef({ x: 0, y: 0 });
  const drag = useDrag({
    disabled: gone,
    start: () => {
      // One that is still on its way out of the bin is left alone.
      if (way.current !== "lies") return false;
      from.current = { x: m.at.x, y: m.at.y };
    },
    move: (d) => {
      if (!d.moved) return;
      if (way.current === "lies") {
        way.current = "held";
        layer(9);
        onLift();
      }
      const x = from.current.x + d.dx;
      const y = from.current.y + d.dy;
      m.to(
        { x, y, scale: 1.05, turn: calm() ? 0 : Math.max(-14, Math.min(14, d.vx * 0.012)) },
        { set: HAND },
      );
      onNear(lidAt(Math.hypot(x + w / 2 - rim.x, y + h / 2 - rim.y)));
    },
    end: (d) => {
      if (way.current !== "held") return;
      way.current = "lies";
      // Thrown at the bin counts as well: where it would be a moment later.
      const x = m.at.x + w / 2 + d.vx * 0.12 - rim.x;
      const y = m.at.y + h / 2 + d.vy * 0.12 - rim.y;
      if (Math.abs(x) < 95 && y > -110) return onDrop();
      onNear(0);
      m.to({ ...at, scale: 1, turn: 0 }, { set: LIE, rest: () => layer(5) });
    },
  });
  return (
    <li
      ref={el}
      inert={gone}
      aria-hidden={gone || undefined}
      data-gone={gone || undefined}
      className="group/thing absolute top-0 left-0 cursor-grab touch-none will-change-transform"
      style={{ width: w, height: h, zIndex: 5 }}
      onKeyDown={(e) => {
        if (e.key !== "Delete" && e.key !== "Backspace") return;
        e.preventDefault();
        onDrop();
      }}
      {...drag}
    >
      {item.node}
      <button
        type="button"
        data-throw={item.id}
        aria-label={`Throw ${item.name} away`}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={onDrop}
        className={cn(
          "absolute -top-2 -right-2 grid size-7 cursor-pointer place-items-center rounded-full bg-foreground text-background opacity-0 transition-opacity duration-(--m-fast) group-hover/thing:opacity-100 focus-visible:opacity-100 group-data-air/thing:opacity-0! pointer-coarse:opacity-100 [&_svg]:size-4",
          focus,
        )}
      >
        <IconX aria-hidden />
      </button>
    </li>
  );
}
