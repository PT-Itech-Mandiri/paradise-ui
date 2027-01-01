"use client";
import { Dialog } from "@base-ui/react/dialog";
import { cn } from "cn";
import * as React from "react";
import { useDrag } from "@/registry/paradise/lib/drag";
import { focus } from "@/registry/paradise/lib/look";
import { calm } from "@/registry/paradise/lib/spring";
import { Springs } from "@/registry/paradise/lib/springs";
import { Button } from "@/registry/paradise/ui/button";
import { drawFoil, Foil } from "@/registry/paradise/ui/tilt-card";

export type InspectorMoment = "pick" | "turn" | "put";
/** Thick enough to be seen from the side, in pixels. */
const THICK = 3.4;
/** The way through the air, and how a card comes round. */
const FLY = { stiffness: 150, damping: 21 };
const ROUND = { stiffness: 95, damping: 13 };
const HAND = { stiffness: 620, damping: 44 };
/** Which side one sees at `turn` degrees: 0 the front, 1 the back. */
export const sideAt = (turn: number) => Math.abs(Math.round(turn / 180)) % 2;
/** Where a card that is let go comes to rest: the side that is nearer, or the next one when it was thrown round. */
export const settle = (turn: number, speed: number) =>
  Math.round((turn + Math.max(-540, Math.min(540, speed * 0.24))) / 180) * 180;

/**
 * A card one can pick up. It comes from its place to the middle of the page, is turned in the hand to see its back, and
 * goes back to where it was. Drag to turn it, throw it round, or use the button and the arrow keys. Escape and a click beside
 * it put it back. With reduced motion it is simply there.
 */
export function CardInspector({
  name,
  front,
  back,
  children,
  ratio = 5 / 7,
  size = 400,
  edge = "#efe6d2",
  foil = false,
  note,
  actions,
  turnLabel = "Turn it over",
  putLabel = "Put it back",
  onOpenChange,
  onMoment,
  className,
  ...props
}: Omit<React.ComponentProps<"button">, "ref" | "name"> & {
  /** What the card is, read aloud. */
  name: string;
  front: React.ReactNode;
  back: React.ReactNode;
  /** What lies in the page. The front, unless you say otherwise. */
  children?: React.ReactNode;
  /** Width of a card for a height of 1. */
  ratio?: number;
  /** Widest it gets in the hand, in pixels. */
  size?: number;
  /** The colour of the card seen from the side. */
  edge?: string;
  /** A quiet film of colour on the front that shows as it is turned. */
  foil?: boolean;
  /** Under the card. */
  note?: React.ReactNode;
  /** More buttons. */
  actions?: React.ReactNode;
  turnLabel?: string;
  putLabel?: string;
  onOpenChange?: (open: boolean) => void;
  onMoment?: (moment: InspectorMoment) => void;
}) {
  // `back` is on its way home: the page is dimmed no more, but the card is still in the air.
  const [phase, setPhase] = React.useState<"home" | "out" | "back">("home");
  const [side, setSide] = React.useState(0);
  const place = React.useRef<HTMLButtonElement>(null);
  const lying = React.useRef<HTMLSpanElement>(null);
  const body = React.useRef<HTMLDivElement>(null);
  const card = React.useRef<HTMLDivElement>(null);
  const shadow = React.useRef<HTMLSpanElement>(null);
  const darks = React.useRef<(HTMLSpanElement | null)[]>([]);
  const film = React.useRef<HTMLSpanElement>(null);
  const sheet = React.useRef<HTMLSpanElement>(null);
  // Its back is made a moment after it was picked up: nobody sees it before, and the first frame is free for the way.
  const full = React.useDeferredValue(phase !== "home", false);
  const tell = React.useRef({ onOpenChange, onMoment });
  React.useLayoutEffect(() => {
    tell.current = { onOpenChange, onMoment };
  });
  const [m] = React.useState(
    () =>
      new Springs({ x: 0, y: 0, scale: 1, turn: 0, lean: 0 }, FLY, (at) => {
        if (!body.current || !card.current) return;
        body.current.style.transform = `translate3d(${at.x.toFixed(2)}px,${at.y.toFixed(2)}px,0) scale(${at.scale.toFixed(4)})`;
        card.current.style.transform = `rotateX(${at.lean.toFixed(2)}deg) rotateY(${at.turn.toFixed(2)}deg)`;
        const [over, up] = [
          Math.sin((at.turn * Math.PI) / 180),
          Math.sin((at.lean * Math.PI) / 180),
        ];
        // What it throws gets narrow as the card stands on its edge.
        if (shadow.current)
          shadow.current.style.transform = `translate3d(0,22px,0) scale(${Math.max(0.1, Math.sqrt(1 - over * over)).toFixed(4)},0.97)`;
        // Light comes from the front: a side that turns away gets darker, on both sides alike.
        for (const d of darks.current) if (d) d.style.opacity = (over * over * 0.5).toFixed(3);
        drawFoil(film.current, sheet.current, over * 1.4, up * 2);
      }),
  );
  React.useEffect(() => () => m.stop(), [m]);
  /** Where something in the page is, as seen from the middle of the page. */
  const placeOf = (e: HTMLElement | null) => {
    const [r, b] = [e?.getBoundingClientRect(), body.current];
    const box = b?.offsetParent?.getBoundingClientRect();
    if (!r || !b?.offsetWidth || !box) return { x: 0, y: 0, scale: 0.6 };
    return {
      x: r.left + r.width / 2 - box.left - (b.offsetLeft + b.offsetWidth / 2),
      y: r.top + r.height / 2 - box.top - (b.offsetTop + b.offsetHeight / 2),
      scale: r.width / b.offsetWidth,
    };
  };
  const pick = () => {
    if (phase === "home") setSide(0);
    setPhase("out");
    tell.current.onOpenChange?.(true);
    tell.current.onMoment?.("pick");
  };
  /** The way home is short the other way round when its back is up. */
  const put = () => {
    if (phase !== "out") return;
    setPhase("back");
    setSide(0);
    tell.current.onMoment?.("put");
    m.to(
      { ...placeOf(place.current), lean: 0, turn: Math.round(m.at.turn / 360) * 360 },
      {
        set: { stiffness: 190, damping: 27 },
        rest: () => {
          setPhase("home");
          tell.current.onOpenChange?.(false);
        },
      },
    );
  };
  const face = (turn: number) => {
    const next = sideAt(turn);
    if (next !== side) tell.current.onMoment?.("turn");
    setSide(next);
    m.to({ turn, lean: 0 }, { set: ROUND });
  };
  const turnOver = (dir: 1 | -1 = 1) => face((Math.round(m.goal.turn / 180) + dir) * 180);
  React.useLayoutEffect(() => {
    if (phase !== "out") return;
    // Taken up again on its way home it goes on from where it is.
    if (!m.moving) m.to({ ...placeOf(lying.current), turn: 0, lean: 0 }, { now: true });
    m.to({ x: 0, y: 0, scale: 1, turn: 0, lean: 0 }, { set: FLY, kick: { turn: -150, lean: 90 } });
  }, [phase]);
  const from = React.useRef(0);
  const caught = React.useRef(false);
  const drag = useDrag({
    start: () => {
      caught.current = phase !== "out";
      if (caught.current) pick();
      from.current = m.at.turn;
    },
    move: (d) => {
      if (calm() || !d.moved) return;
      const w = body.current?.offsetWidth ?? size;
      // Half the width turns it as far as it goes in a real hand.
      m.to(
        {
          turn: from.current + (d.dx / w) * 190,
          lean: Math.max(-24, Math.min(24, (-d.dy / w) * 60)),
        },
        { set: HAND },
      );
    },
    end: (d) => {
      // A tap turns it, but one that catches it on its way home only keeps it here.
      if (!d.moved) return caught.current ? undefined : turnOver();
      if (calm()) return Math.abs(d.dx) > 40 ? turnOver(d.dx > 0 ? 1 : -1) : undefined;
      face(settle(m.at.turn, m.speed.turn));
    },
  });
  const round = "rounded-[6%/4.3%]";
  const flat = "absolute inset-0 overflow-hidden rounded-[inherit]";
  return (
    <Dialog.Root
      open={phase !== "home"}
      onOpenChange={(open) => (open ? pick() : phase === "out" ? put() : undefined)}
    >
      <span
        data-slot="card-inspector"
        data-away={phase === "home" ? undefined : ""}
        className={cn("group/place relative block w-40 select-none", round, className)}
        style={{ aspectRatio: ratio }}
      >
        {/* The empty place it goes back to. */}
        <span
          aria-hidden
          className={cn(
            "absolute inset-0 border-2 border-dashed border-border opacity-0 transition-opacity duration-(--m-box) group-data-away/place:opacity-100 motion-reduce:transition-none",
            round,
          )}
        />
        <span
          ref={lying}
          aria-hidden
          inert
          className={cn(
            "absolute inset-0 shadow-[0_3px_10px_rgb(20_12_20/0.24)] transition-[translate] duration-(--m-box) ease-(--ease) group-hover/place:-translate-y-1 group-data-away/place:opacity-0 group-data-away/place:transition-none motion-reduce:transition-none",
            round,
          )}
        >
          <span className={cn(flat, "block")}>{children ?? front}</span>
        </span>
        <Dialog.Trigger
          ref={place}
          aria-label={`Look at ${name}`}
          className={cn("absolute inset-0 cursor-pointer touch-manipulation", round, focus)}
          {...props}
        />
      </span>
      <Dialog.Portal>
        <Dialog.Backdrop
          data-back={phase === "back" || undefined}
          className="fixed inset-0 z-50 min-h-dvh bg-[rgb(20_18_30/0.78)] transition-opacity duration-[calc(var(--m-box)*1.4)] data-back:opacity-0 motion-reduce:transition-none starting:opacity-0"
        />
        <Dialog.Popup
          data-slot="card-inspector-stage"
          finalFocus={place}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-9 overflow-hidden p-4 outline-none"
          onClick={(e) => e.target === e.currentTarget && put()}
          onKeyDown={(e) => {
            if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
            e.preventDefault();
            turnOver(e.key === "ArrowRight" ? 1 : -1);
          }}
        >
          <Dialog.Title className="sr-only">{name}</Dialog.Title>
          <Dialog.Description className="sr-only">
            Turn the card with the arrow keys. Escape puts it back.
          </Dialog.Description>
          <p aria-live="polite" className="sr-only">
            {phase === "out" ? (side ? "Its back" : "Its front") : ""}
          </p>
          <div
            ref={body}
            className="relative shrink-0 cursor-grab touch-none will-change-transform select-none perspective-[2200px]"
            style={{
              aspectRatio: ratio,
              width: `min(${size}px, 82vw, calc((100dvh - ${note || actions ? 250 : 190}px) * ${ratio}))`,
            }}
            {...drag}
          >
            <span
              ref={shadow}
              aria-hidden
              className={cn("absolute inset-[3%] will-change-transform", round)}
              style={{ boxShadow: "0 18px 50px 10px rgb(0 0 0/0.42)" }}
            />
            <div ref={card} className={cn("absolute inset-0 transform-3d", round)}>
              {/* The card between its two faces, as thick as board: three sheets for the corners and a wall on each side. */}
              {[-1, 0, 1].map((z) => (
                <span
                  key={z}
                  aria-hidden
                  className="absolute inset-0 rounded-[inherit]"
                  style={{
                    background: `color-mix(in oklab, ${edge} 86%, #4a3b2c)`,
                    transform: `translateZ(${z}px)`,
                  }}
                />
              ))}
              {[0, 100].map((x) => (
                <span
                  key={x}
                  aria-hidden
                  className="absolute inset-y-[4.3%]"
                  style={{
                    background: `color-mix(in oklab, ${edge} 86%, #4a3b2c)`,
                    left: `${x}%`,
                    width: THICK,
                    marginLeft: -THICK / 2,
                    transform: "rotateY(90deg)",
                  }}
                />
              ))}
              {[front, back].map((what, i) => (
                <div
                  key={i ? "back" : "front"}
                  inert={side !== i}
                  aria-hidden={side !== i}
                  className={cn(flat, "backface-hidden")}
                  style={{ transform: `${i ? "rotateY(180deg) " : ""}translateZ(${THICK / 2}px)` }}
                >
                  {(full || !i) && what}
                  {foil && !i && <Foil film={film} sheet={sheet} />}
                  <span
                    ref={(e) => {
                      darks.current[i] = e;
                    }}
                    aria-hidden
                    className="pointer-events-none absolute inset-0 bg-[#100c18] opacity-0 will-change-[opacity]"
                  />
                </div>
              ))}
            </div>
          </div>
          <div
            data-back={phase === "back" || undefined}
            className="relative flex max-w-full flex-col items-center gap-3 rounded-(--r-box) border-(length:--bw-pop) border-solid border-edge bg-popover p-3 text-center text-popover-foreground shadow-(--sh-pop) transition-[opacity,translate] delay-[calc(var(--m-fast)*0.7)] duration-[calc(var(--m-box)*1.4)] ease-(--ease) data-back:opacity-0 data-back:delay-0 data-back:duration-(--m-out) motion-reduce:transition-none starting:translate-y-3 starting:opacity-0"
          >
            {note && <div className="max-w-[44ch] px-2 text-(length:--fs-small)">{note}</div>}
            <div className="flex flex-wrap items-center justify-center gap-2">
              <Button onClick={() => turnOver()}>{turnLabel}</Button>
              {actions}
              <Button variant="outline" onClick={put}>
                {putLabel}
              </Button>
            </div>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
