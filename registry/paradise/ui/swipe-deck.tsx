"use client";
import { IconArrowBackUp, IconCheck, IconX } from "@tabler/icons-react";
import { cn } from "cn";
import * as React from "react";
import { useWidth } from "@/registry/paradise/hooks/use-width";
import { useDrag } from "@/registry/paradise/lib/drag";
import { focus } from "@/registry/paradise/lib/look";
import { calm } from "@/registry/paradise/lib/spring";
import { askew, Springs } from "@/registry/paradise/lib/springs";
import { Button } from "@/registry/paradise/ui/button";
import { IconButton } from "@/registry/paradise/ui/icon-button";

export type DeckSide = "left" | "right";
export type DeckCard = {
  id: string;
  /** Read aloud. */
  name: string;
  face: React.ReactNode;
};
export type DeckChoice = { id: string; side: DeckSide };
/** Which side a card goes to that is let go here, or null when it comes back. Speed counts as much as way. */
export function thrown(x: number, speed: number, w: number): DeckSide | null {
  const far = x + speed * 0.18;
  // Thrown back towards the middle it stays, however far out it was.
  if (Math.abs(far) < w * 0.42 || (x && Math.sign(far) !== Math.sign(x))) return null;
  return far > 0 ? "right" : "left";
}
const LIE = { stiffness: 240, damping: 24 };
const AWAY = { stiffness: 110, damping: 20 };
const HAND = { stiffness: 800, damping: 52 };

/**
 * A deck one decides on, card by card: throw it to the right to keep it, to the left to let it go. Every choice can be taken
 * back. The buttons and the arrow keys do the same, Backspace undoes. When the last one is gone, `done` takes its place.
 */
export function SwipeDeck({
  label,
  cards,
  left = "Pass",
  right = "Keep",
  onDecide,
  onUndo,
  done,
  ratio = 5 / 7,
  size = 248,
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  label: string;
  cards: readonly DeckCard[];
  /** What it means to throw it to either side. */
  left?: string;
  right?: string;
  onDecide?: (choice: DeckChoice) => void;
  onUndo?: (choice: DeckChoice) => void;
  /** What is there when all are decided. */
  done?: React.ReactNode | ((choices: readonly DeckChoice[]) => React.ReactNode);
  /** Width of a card for a height of 1. */
  ratio?: number;
  /** Widest card in pixels. */
  size?: number;
}) {
  const root = React.useRef<HTMLDivElement>(null);
  const width = useWidth(root);
  const w = Math.round(Math.min(size, (width || 640) * 0.66));
  const h = Math.round(w / ratio);
  const [choices, setChoices] = React.useState<readonly DeckChoice[]>([]);
  // The name of the one just taken back, until the next is decided.
  const [back, setBack] = React.useState<string | null>(null);
  const at = choices.length;
  const top = cards[at];
  const decide = (side: DeckSide) => {
    if (!top) return;
    const choice = { id: top.id, side };
    setChoices([...choices, choice]);
    setBack(null);
    onDecide?.(choice);
  };
  const undo = () => {
    const last = choices.at(-1);
    if (!last) return;
    setChoices(choices.slice(0, -1));
    setBack(cards[at - 1]?.name ?? null);
    onUndo?.(last);
  };
  const last = choices.at(-1);
  const said = last && cards.find((c) => c.id === last.id);
  return (
    <div
      ref={root}
      data-slot="swipe-deck"
      role="group"
      aria-label={label}
      className={cn("flex w-full min-w-0 flex-col items-center gap-3 select-none", className)}
      {...props}
    >
      <div className="flex w-full justify-center overflow-x-clip py-7">
        {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- the arrows decide from here */}
        <div
          tabIndex={0}
          role="group"
          aria-label={
            top
              ? `${top.name}, ${at + 1} of ${cards.length}. Left arrow: ${left}. Right arrow: ${right}.`
              : "All decided"
          }
          className={cn("relative isolate rounded-[6%/4.3%]", focus)}
          style={{ width: w, height: h }}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") decide("left");
            else if (e.key === "ArrowRight") decide("right");
            else if (e.key === "Backspace") undo();
            else return;
            e.preventDefault();
          }}
        >
          <div
            inert={!!top}
            aria-hidden={!!top}
            data-end={!top || undefined}
            className="absolute inset-0 grid place-items-center rounded-[inherit] border-2 border-dashed border-border p-5 text-center text-muted-foreground opacity-0 transition-opacity duration-(--m-box) data-end:opacity-100 motion-reduce:transition-none"
          >
            {!top && (typeof done === "function" ? done(choices) : (done ?? "All decided"))}
          </div>
          {cards.map((c, i) => {
            // Two that were thrown are kept in the air, three lie ready.
            if (i < at - 3 || i > at + 3) return null;
            return (
              <Thrown
                key={c.id}
                id={c.id}
                deep={i - at}
                side={i < at ? choices[i]?.side : undefined}
                w={w}
                words={[left, right]}
                onThrow={decide}
              >
                {c.face}
              </Thrown>
            );
          })}
        </div>
      </div>
      <div className="flex items-center gap-2.5">
        <Button variant="outline" disabled={!top} onClick={() => decide("left")}>
          <IconX aria-hidden />
          {left}
        </Button>
        <IconButton variant="ghost" label="Take the last one back" disabled={!at} onClick={undo}>
          <IconArrowBackUp />
        </IconButton>
        <Button disabled={!top} onClick={() => decide("right")}>
          <IconCheck aria-hidden />
          {right}
        </Button>
      </div>
      <p aria-live="polite" className="text-(length:--fs-small) text-muted-foreground tabular-nums">
        {back
          ? `${back} is back. `
          : said && last
            ? `${said.name}: ${last.side === "left" ? left : right}. `
            : ""}
        {top ? `${at + 1} of ${cards.length}` : "All decided"}
      </p>
    </div>
  );
}
function Thrown({
  id,
  deep,
  side,
  w,
  words,
  onThrow,
  children,
}: {
  id: string;
  /** 0 on top, below 0 when it was thrown. */
  deep: number;
  side?: DeckSide;
  w: number;
  words: readonly [string, string];
  onThrow: (side: DeckSide) => void;
  children: React.ReactNode;
}) {
  const el = React.useRef<HTMLDivElement>(null);
  const marks = React.useRef<Record<DeckSide, HTMLSpanElement | null>>({ left: null, right: null });
  const way = React.useRef(w);
  const out = side === "left" ? -1 : 1;
  /** Below 0 when it was taken at its foot: then it turns the other way, as a real one does. */
  const low = React.useRef(1);
  /** The word that may show while no hand is on it: one that swings past its place says nothing else. */
  const only = React.useRef<DeckSide | null>(null);
  const place = side
    ? { x: out * w * 2.1, y: w * 0.24, turn: out * 24, scale: 1, there: 1 }
    : {
        x: 0,
        y: deep * 7,
        turn: deep ? askew(id) * 1.6 : 0,
        scale: 1 - deep * 0.035,
        there: deep > 2 ? 0 : 1,
      };
  const [m] = React.useState(
    () =>
      new Springs({ ...place }, LIE, (at) => {
        if (!el.current) return;
        el.current.style.transform = `translate3d(${at.x.toFixed(2)}px,${at.y.toFixed(2)}px,0) rotate(${at.turn.toFixed(3)}deg) scale(${at.scale.toFixed(4)})`;
        // It stays whole as long as it is over the others, and is gone before it stops.
        const far = 1 - (Math.abs(at.x) / way.current - 1.3) / 0.6;
        el.current.style.opacity = Math.max(0, Math.min(1, at.there, far)).toFixed(3);
        // The word is printed on the card as it goes, and is clear before the point where it would stay gone.
        const part = at.x / (way.current * 0.36);
        for (const [s, k] of [
          ["left", -1],
          ["right", 1],
        ] as const) {
          const e = marks.current[s];
          const may = !only.current || only.current === s;
          if (e) e.style.opacity = (may ? Math.max(0, Math.min(1, part * k)) : 0).toFixed(3);
        }
      }),
  );
  React.useLayoutEffect(() => {
    way.current = w;
    m.draw();
  });
  React.useEffect(() => () => m.stop(), [m]);
  React.useLayoutEffect(() => {
    if (side) only.current = side;
    m.to({ ...place, turn: place.turn * (side ? low.current : 1) }, { set: side ? AWAY : LIE });
  }, [deep, side, w]);
  const drag = useDrag({
    disabled: deep !== 0,
    move: (d) => {
      if (calm() || !d.moved) return;
      only.current = null;
      low.current = d.y - d.dy > 0 ? -1 : 1;
      m.to({ x: d.dx, y: d.dy * 0.6, turn: (d.dx / w) * 13 * low.current }, { set: HAND });
    },
    end: (d) => {
      if (!d.moved) return;
      only.current = d.dx < 0 ? "left" : "right";
      const to = thrown(d.dx, d.vx, w);
      if (to) onThrow(to);
      else m.to(place, { set: LIE });
    },
  });
  return (
    <div
      ref={el}
      inert={deep !== 0}
      aria-hidden={deep !== 0 || undefined}
      data-deep={deep}
      className="absolute inset-0 cursor-grab touch-pan-y will-change-[transform,opacity]"
      style={{ zIndex: 20 - deep }}
      {...drag}
    >
      <div className="absolute inset-0 overflow-hidden rounded-[6%/4.3%] shadow-[0_2px_10px_rgb(20_12_20/0.28)]">
        {children}
      </div>
      {(["right", "left"] as const).map((s) => (
        <span
          key={s}
          ref={(e) => {
            marks.current[s] = e;
          }}
          aria-hidden
          className={cn(
            "absolute top-[7%] rounded-(--r-tag) border-3 px-2.5 py-0.5 text-lg font-extrabold opacity-0",
            s === "right"
              ? "left-[7%] -rotate-12 border-primary bg-primary text-primary-foreground"
              : "right-[7%] rotate-12 border-foreground bg-foreground text-background",
          )}
        >
          {words[s === "right" ? 1 : 0]}
        </span>
      ))}
    </div>
  );
}
