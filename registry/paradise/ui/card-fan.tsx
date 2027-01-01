"use client";
import { cn } from "cn";
import * as React from "react";
import { useSeen } from "@/registry/paradise/hooks/use-seen";
import { useWidth } from "@/registry/paradise/hooks/use-width";
import { useValue } from "@/registry/paradise/lib/drag";
import { calm } from "@/registry/paradise/lib/spring";
import { askew, Springs } from "@/registry/paradise/lib/springs";

export type FanCard = {
  id: string;
  /** Read aloud. */
  name: string;
  face: React.ReactNode;
  disabled?: boolean;
};
export type FanMoment = "deal" | "gather" | "lift" | "choose";
export type FanPlace = { x: number; y: number; turn: number; scale: number };
type Size = { w: number; h: number };
/** How far apart the cards of a hand lie. There is always room to part them, so that one is seen whole. */
export function fanStep(n: number, room: number, card: Size): number {
  if (n < 2) return 0;
  const lean = card.h * 0.32;
  const free = room - lean - card.w * 2;
  return Math.max(8, Math.min(card.w * 0.6, n > 2 ? free / (n - 2) : card.w * 0.6));
}
/**
 * The places of a hand of cards, from the middle. The card at `up` stands out: the hand parts beside it, so it is seen whole
 * and still lies between its neighbours. `chosen` stays a little higher.
 */
export function fan(
  n: number,
  room: number,
  card: Size,
  up: number | null = null,
  chosen: number | null = null,
): FanPlace[] {
  const step = fanStep(n, room, card);
  const each = n > 1 ? Math.min(6.5, 34 / (n - 1)) : 0;
  const round = each ? step / ((each * Math.PI) / 180) : 0;
  const part = up !== null && up < n - 1 ? (card.w * 1.05 - step) / 2 : 0;
  return Array.from({ length: n }, (_, i) => {
    const s = i - (n - 1) / 2;
    const turn = s * each;
    const y = round * (1 - Math.cos((turn * Math.PI) / 180));
    const x = s * step + (up === null ? 0 : i > up ? part : -part);
    if (i === up) return { x, y: y - card.h * 0.17, turn: turn * 0.12, scale: 1.05 };
    return {
      x,
      y: y - (i === chosen ? card.h * 0.11 : 0),
      turn: turn + (up === null ? 0 : (i > up ? 1.6 : -1) / Math.abs(i - up)),
      scale: 1,
    };
  });
}
/** Which card is under a hand at `x` from the middle. Asked of the hand at rest, so what is lifted never slips away. */
export function fanAt(n: number, room: number, card: Size, x: number): number | null {
  const step = fanStep(n, room, card);
  const first = -((n - 1) / 2) * step - card.w / 2;
  if (!n || x < first - 14 || x > -first + 14) return null;
  return Math.max(0, Math.min(n - 1, Math.floor((x - first) / Math.max(1, step))));
}
const GO = { stiffness: 340, damping: 31 };

/**
 * A hand of cards. It spreads out when it comes into sight; the one you point at rises and the others make room. Slide a finger
 * along to look at each, tap to choose. Arrow keys, Home and End go through them, Enter or Space chooses. With `open`
 * false they lie in a pile.
 */
export function CardFan({
  label,
  cards,
  value,
  defaultValue = null,
  onValueChange,
  open = true,
  ratio = 5 / 7,
  size = 168,
  onMoment,
  className,
  style,
  ...props
}: Omit<React.ComponentProps<"div">, "children" | "defaultValue" | "onChange"> & {
  label: string;
  cards: readonly FanCard[];
  /** The id of the chosen card. */
  value?: string | null;
  defaultValue?: string | null;
  /** Choosing the same card again lays it back. */
  onValueChange?: (id: string | null) => void;
  /** Spread out, or gathered in a pile. */
  open?: boolean;
  /** Width of a card for a height of 1. */
  ratio?: number;
  /** Widest card in pixels. */
  size?: number;
  onMoment?: (moment: FanMoment) => void;
}) {
  const root = React.useRef<HTMLDivElement>(null);
  const id = React.useId();
  const width = useWidth(root);
  const room = width || 640;
  const w = Math.round(Math.min(size, room * 0.3));
  const card = { w, h: Math.round(w / ratio) };
  const n = cards.length;
  const [chosen, choose] = useValue<string | null>(value, defaultValue, onValueChange);
  const [up, setUp] = React.useState<number | null>(null);
  // The hand waits until somebody sees it.
  const seen = useSeen(root);
  const spread = open && seen;
  const at = cards.findIndex((c) => c.id === chosen);
  const lift = spread && up !== null && up < n ? up : null;
  const places = spread
    ? fan(n, room, card, lift, at < 0 ? null : at)
    : cards.map((c, i) => ({
        x: askew(c.id) * 3,
        y: (n - i) * -0.7,
        turn: askew(c.id, 1) * 3.4,
        scale: 1,
      }));
  const was = React.useRef(spread);
  React.useEffect(() => {
    if (was.current === spread) return;
    was.current = spread;
    onMoment?.(spread ? "deal" : "gather");
  }, [spread]);
  const raise = (i: number | null) => {
    if (i === up) return;
    setUp(i);
    if (i !== null) onMoment?.("lift");
  };
  const take = (i: number | null) => {
    const c = i === null ? undefined : cards[i];
    if (!c || c.disabled || !open) return;
    choose(c.id === chosen ? null : c.id);
    onMoment?.("choose");
  };
  const under = (e: React.PointerEvent) => {
    const r = root.current?.getBoundingClientRect();
    return r && spread ? fanAt(n, room, card, e.clientX - r.left - r.width / 2) : null;
  };
  const down = React.useRef<{ x: number; y: number } | null>(null);
  const drop = fan(n, room, card)[0]?.y ?? 0;
  const top = card.h * 0.17 + card.h * 0.03 + 6;
  return (
    <div
      ref={root}
      data-slot="card-fan"
      id={id}
      role="listbox"
      aria-label={label}
      aria-orientation="horizontal"
      aria-activedescendant={up === null || !cards[up] ? undefined : `${id}-${cards[up].id}`}
      tabIndex={0}
      className={cn(
        "group/fan relative isolate w-full cursor-pointer touch-pan-y outline-none select-none",
        className,
      )}
      style={{ height: Math.ceil(top + card.h + Math.max(drop, 0) + card.h * 0.06 + 12), ...style }}
      onFocus={(e) => {
        if (e.currentTarget.matches(":focus-visible")) raise(up ?? Math.max(0, at));
      }}
      onBlur={() => raise(null)}
      onKeyDown={(e) => {
        const now = up ?? Math.max(0, at);
        const to = {
          ArrowRight: now + 1,
          ArrowDown: now + 1,
          ArrowLeft: now - 1,
          ArrowUp: now - 1,
          Home: 0,
          End: n - 1,
        }[e.key];
        if (to !== undefined) raise(up === null ? now : Math.max(0, Math.min(n - 1, to)));
        else if (e.key === "Enter" || e.key === " ") take(now);
        else return;
        e.preventDefault();
      }}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        down.current = { x: e.clientX, y: e.clientY };
        raise(under(e));
      }}
      onPointerMove={(e) => raise(under(e))}
      onPointerUp={(e) => {
        const d = down.current;
        down.current = null;
        // A finger that slid along was only looking.
        if (d && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 9) take(under(e));
      }}
      onPointerCancel={() => {
        down.current = null;
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") raise(null);
      }}
      {...props}
    >
      {cards.map((c, i) => (
        <Dealt
          key={c.id}
          place={places[i] as FanPlace}
          size={card}
          top={top}
          wait={i * 26}
          deal={spread}
          option={{
            id: `${id}-${c.id}`,
            "aria-selected": c.id === chosen,
            "aria-disabled": c.disabled || undefined,
            "aria-label": c.name,
          }}
          data-off={c.disabled || undefined}
          data-up={i === lift || undefined}
          data-chosen={c.id === chosen || undefined}
        >
          {c.face}
        </Dealt>
      ))}
    </div>
  );
}
/** One card of the hand on its way to its place. */
function Dealt({
  place,
  size,
  top,
  wait,
  deal,
  option,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  /** For who does not see it. It lies empty over the card, so that only its name is read and not what is printed on it. */
  option: React.ComponentProps<"div">;
  place: FanPlace;
  size: Size;
  top: number;
  wait: number;
  deal: boolean;
}) {
  const el = React.useRef<HTMLDivElement>(null);
  const [m] = React.useState(
    () =>
      new Springs({ ...place }, GO, (at) => {
        if (el.current)
          el.current.style.transform = `translate3d(${at.x.toFixed(2)}px,${at.y.toFixed(2)}px,0) rotate(${at.turn.toFixed(3)}deg) scale(${at.scale.toFixed(4)})`;
      }),
  );
  React.useLayoutEffect(() => m.draw(), [m]);
  React.useEffect(() => () => m.stop(), [m]);
  const dealt = React.useRef(deal);
  React.useLayoutEffect(() => {
    const fresh = dealt.current !== deal;
    dealt.current = deal;
    const go = () => m.to(place, { set: fresh ? { stiffness: 170, damping: 22 } : GO });
    // One after the other when the hand is dealt or gathered, all at once in between.
    if (!fresh || !wait || calm()) return go();
    const t = setTimeout(go, wait);
    return () => clearTimeout(t);
  }, [place.x, place.y, place.turn, place.scale, deal]);
  return (
    <div
      ref={el}
      className="group/card absolute left-1/2 will-change-transform data-off:opacity-55"
      role="presentation"
      style={{ width: size.w, height: size.h, marginLeft: -size.w / 2, top }}
      {...props}
    >
      <div
        aria-hidden
        className="absolute inset-0 overflow-hidden rounded-[6%/4.3%] shadow-[0_2px_9px_rgb(20_12_20/0.3)]"
      >
        {children}
      </div>
      <div role="option" {...option} className="absolute inset-0" />
      {/* The chosen one, and the one the keys are at. */}
      <span
        aria-hidden
        className="pointer-events-none absolute -inset-[3px] rounded-[7%/5%] border-3 border-primary opacity-0 transition-opacity duration-(--m-fast) group-data-chosen/card:opacity-100 motion-reduce:transition-none"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute -inset-[7px] rounded-[8%/6%] border-2 border-ring opacity-0 group-focus-visible/fan:group-data-up/card:opacity-100"
      />
    </div>
  );
}
