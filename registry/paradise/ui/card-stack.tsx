"use client";
import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";
import { cn } from "cn";
import * as React from "react";
import { useWidth } from "@/registry/paradise/hooks/use-width";
import { useDrag } from "@/registry/paradise/lib/drag";
import { focus } from "@/registry/paradise/lib/look";
import { calm } from "@/registry/paradise/lib/spring";
import { askew, Springs } from "@/registry/paradise/lib/springs";
import { IconButton } from "@/registry/paradise/ui/icon-button";

export type StackCard = {
  id: string;
  /** Written under the pile and read aloud. */
  name: string;
  face: React.ReactNode;
};
export type StackMoment = "lift" | "under" | "land";
const LIE = { stiffness: 210, damping: 24 };
const AWAY = { stiffness: 230, damping: 25 };
const HAND = { stiffness: 700, damping: 48 };
/** How far to the side a card has to be, in widths, before it can go under the pile or come out on top of it. */
const CLEAR = 1.12;
const mod = (a: number, n: number) => ((a % n) + n) % n;
/** How deep card `i` of `n` lies when card `on` is on top: 0 on top, n - 1 at the foot. `on` counts on and on. */
export const depthOf = (i: number, on: number, n: number) => mod(i - on, n);
/** The shortest way round to a card, forwards or back. */
export function wayRound(on: number, to: number, n: number): number {
  const on_ = mod(to - on, n);
  return on_ > n / 2 ? on_ - n : on_;
}

/**
 * A pile of cards to leaf through. Pull the top one aside and let go: it goes round and under the pile. Going back, the last
 * one comes out from below and lies on top. Tap, swipe, use the buttons or the arrow keys, as fast as you like. With
 * reduced motion the next card is simply there.
 */
export function CardStack({
  label,
  cards,
  index: asked,
  defaultIndex = 0,
  onIndexChange,
  ratio = 5 / 7,
  size = 248,
  onMoment,
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  label: string;
  cards: readonly StackCard[];
  /** The card on top. */
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  /** Width of a card for a height of 1. */
  ratio?: number;
  /** Widest card in pixels. */
  size?: number;
  onMoment?: (moment: StackMoment) => void;
}) {
  const root = React.useRef<HTMLDivElement>(null);
  const width = useWidth(root);
  const w = Math.round(Math.min(size, (width || 640) * 0.56));
  const h = Math.round(w / ratio);
  const n = cards.length;
  // Counts on and on, so that a card knows whether it went under the pile or came out of it.
  const [on, setOn] = React.useState(asked ?? defaultIndex);
  const [side, setSide] = React.useState<1 | -1>(-1);
  const go = (by: number, to: 1 | -1 = -1) => {
    if (n < 2 || !by) return;
    setSide(to);
    setOn(on + by);
    onIndexChange?.(mod(on + by, n));
  };
  React.useEffect(() => {
    if (asked !== undefined && n) setOn((o) => o + wayRound(o, asked, n));
  }, [asked, n]);
  const top = cards[mod(on, Math.max(1, n))];
  const words = top ? `${mod(on, n) + 1} of ${n}` : "No cards";
  return (
    <div
      ref={root}
      data-slot="card-stack"
      role="group"
      aria-roledescription="pile of cards"
      aria-label={label}
      className={cn("flex w-full min-w-0 flex-col items-center gap-3 select-none", className)}
      {...props}
    >
      <div className="flex w-full justify-center overflow-x-clip py-6">
        {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- the arrows go through the pile from here */}
        <div
          tabIndex={0}
          role="group"
          aria-label={`${label}, card ${words}${top ? `, ${top.name}` : ""}. Arrow keys go through the pile.`}
          className={cn("relative isolate rounded-[6%/4.3%]", focus)}
          style={{ width: w, height: h }}
          onKeyDown={(e) => {
            const by = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key];
            if (!by) return;
            e.preventDefault();
            go(by);
          }}
        >
          {cards.map((c, i) => {
            const deep = depthOf(i, on, n);
            // In a large pile the middle is never seen.
            if (deep > 5 && deep < n - 6) return null;
            return (
              <Piled
                key={c.id}
                id={c.id}
                deep={deep}
                order={on + deep}
                side={side}
                w={w}
                onNext={(to) => go(1, to)}
                onMoment={onMoment}
              >
                {c.face}
              </Piled>
            );
          })}
        </div>
      </div>
      <div className="flex max-w-full items-center gap-2">
        <IconButton variant="outline" label="Card before" disabled={n < 2} onClick={() => go(-1)}>
          <IconChevronLeft />
        </IconButton>
        <p className="min-w-36 text-center text-(length:--fs-small)" aria-live="polite">
          <span className="block truncate font-(weight:--w-label)">{top?.name}</span>
          <span className="block text-muted-foreground tabular-nums">{words}</span>
        </p>
        <IconButton variant="outline" label="Next card" disabled={n < 2} onClick={() => go(1)}>
          <IconChevronRight />
        </IconButton>
      </div>
    </div>
  );
}
/** One card of the pile. It only changes its height in the pile while it is beside it, never through another card. */
function Piled({
  id,
  deep,
  order,
  side,
  w,
  onNext,
  onMoment,
  children,
}: {
  id: string;
  deep: number;
  /** Of two cards the one with the smaller number lies higher. */
  order: number;
  side: 1 | -1;
  w: number;
  onNext: (side: 1 | -1) => void;
  onMoment?: (moment: StackMoment) => void;
  children: React.ReactNode;
}) {
  const el = React.useRef<HTMLDivElement>(null);
  // Nobody piles cards quite straight. The one on top was put there with care.
  const place = {
    x: deep ? askew(id) * w * 0.018 : 0,
    y: deep ? askew(id, 1) * w * 0.016 : 0,
    turn: deep ? askew(id, 2) * 3.4 : askew(id, 2) * 0.5,
  };
  const now = React.useRef({ place, order, w, lies: order, away: false, onMoment });
  React.useLayoutEffect(() => {
    Object.assign(now.current, { place, order, w, onMoment });
  });
  const [m] = React.useState(
    () =>
      new Springs({ ...place }, LIE, (at) => {
        const [e, s] = [el.current, now.current];
        if (!e) return;
        if (s.away && Math.abs(at.x) >= s.w * CLEAR) {
          s.away = false;
          s.lies = s.order;
          e.style.zIndex = String(-s.lies);
          s.onMoment?.("under");
          m.to(s.place, { set: LIE, rest: () => now.current.onMoment?.("land") });
        }
        e.style.transform = `translate3d(${at.x.toFixed(2)}px,${at.y.toFixed(2)}px,0) rotate(${at.turn.toFixed(3)}deg)`;
      }),
  );
  React.useLayoutEffect(() => m.draw(), [m]);
  React.useEffect(() => () => m.stop(), [m]);
  React.useLayoutEffect(() => {
    const [s, e] = [now.current, el.current];
    s.away = s.lies !== order;
    if (s.away && calm() && e) {
      s.away = false;
      s.lies = order;
      e.style.zIndex = String(-order);
    }
    if (!s.away) return m.to(place, { set: LIE });
    // Out on the side it was thrown to, a little further than it has to go.
    const to = m.at.x && Math.abs(m.at.x) > w * 0.12 ? Math.sign(m.at.x) : side;
    m.to({ x: to * w * (CLEAR + 0.12), y: m.at.y * 0.6 - w * 0.03, turn: to * 5 }, { set: AWAY });
  }, [order, deep, w]);
  const drag = useDrag({
    disabled: deep !== 0,
    start: () => now.current.onMoment?.("lift"),
    move: (d) => {
      if (calm() || !d.moved) return;
      m.to({ x: d.dx, y: d.dy * 0.7, turn: (d.dx / w) * 11 }, { set: HAND });
    },
    end: (d) => {
      if (!d.moved) return onNext(-1);
      const far = d.dx + d.vx * 0.16;
      if (Math.abs(far) > w * 0.4) onNext(far > 0 ? 1 : -1);
      else m.to(place, { set: LIE });
    },
  });
  return (
    <div
      ref={el}
      aria-hidden={deep !== 0 || undefined}
      inert={deep !== 0}
      data-deep={deep}
      className="absolute inset-0 touch-pan-y will-change-transform"
      style={{ zIndex: -now.current.lies }}
      {...drag}
    >
      <div className="absolute inset-0 overflow-hidden rounded-[6%/4.3%] shadow-[0_2px_9px_rgb(20_12_20/0.26)]">
        {children}
      </div>
    </div>
  );
}
