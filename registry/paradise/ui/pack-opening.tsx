"use client";
import { cn } from "cn";
import * as React from "react";
import { flushSync } from "react-dom";
import { useWidth } from "@/registry/paradise/hooks/use-width";
import { focus } from "@/registry/paradise/lib/look";
import { type Fold, idle, Sheet } from "@/registry/paradise/lib/paper";
import { calm, Spring } from "@/registry/paradise/lib/spring";
import { useTilt } from "@/registry/paradise/hooks/use-tilt";
import { Button } from "@/registry/paradise/ui/button";
import { Pagination } from "@/registry/paradise/ui/pagination";

export type PackCard = {
  id: string;
  /** Read aloud. What one sees of it is on the card. */
  name: string;
  rarity?: string;
  face: React.ReactNode;
  /** A mark beside the rarity at the end, such as "New". */
  mark?: string;
};
export type Pack = {
  id: string;
  label: string;
  front: React.ReactNode;
  cards: readonly PackCard[];
};
/** `level` says how much is made of it: 0 nothing, 1 a glow, 2 the rays, 3 the rays and all the time in the world. */
export type Rarity = { label: string; color: string; level: 0 | 1 | 2 | 3 };
export type PackMoment = "grab" | "tear" | "open" | "turn" | "rare" | "next" | "end";
export const RARITIES: Record<string, Rarity> = {
  common: { label: "Common", color: "#8A8F98", level: 0 },
  uncommon: { label: "Uncommon", color: "#2B8A72", level: 0 },
  rare: { label: "Rare", color: "#3E74C9", level: 1 },
  epic: { label: "Epic", color: "#8A56C4", level: 2 },
  legendary: { label: "Legendary", color: "#E0962A", level: 3 },
};

export type Flow = { phase: "sealed" | "cards" | "end"; at: number; up: boolean };
/** What comes after what. A press turns the top card over, the next one puts it away, and after the last all are laid out. */
export function flow(
  s: Flow,
  did: "open" | "turn" | "next" | "skip" | "again",
  cards: number,
): Flow {
  if (did === "again") return { phase: "sealed", at: 0, up: false };
  if (did === "skip") return s.phase === "cards" ? { ...s, phase: "end", up: false } : s;
  if (did === "open")
    return s.phase === "sealed" ? { phase: cards ? "cards" : "end", at: 0, up: false } : s;
  if (s.phase !== "cards") return s;
  if (did === "turn") return s.up ? s : { ...s, up: true };
  if (!s.up) return s;
  return s.at + 1 < cards
    ? { phase: "cards", at: s.at + 1, up: false }
    : { ...s, phase: "end", up: false };
}
type Seat = { x: number; y: number; scale: number; turn: number };
/** In the pack. */
const SEALED: Seat = { x: 0, y: -8, scale: 0.86, turn: 0 };
/** Rows for the cards at the end: as large as the room allows, the last row in the middle. */
export function spread(
  n: number,
  w: number,
  h: number,
  card: { w: number; h: number },
  label = 30,
  gap = 12,
): Seat[] {
  let best = { columns: 1, scale: 0 };
  for (let columns = 1; columns <= Math.max(1, n); columns++) {
    const rows = Math.ceil(n / columns);
    const scale = Math.min(
      (w - gap * (columns - 1)) / columns / card.w,
      ((h - gap * (rows - 1)) / rows - label) / card.h,
      0.72,
    );
    if (scale > best.scale + 0.001) best = { columns, scale };
  }
  const { columns, scale } = best;
  const rows = Math.ceil(n / columns);
  const [cw, ch] = [card.w * scale + gap, card.h * scale + label + gap];
  return Array.from({ length: n }, (_, i) => {
    const row = Math.floor(i / columns);
    const inRow = Math.min(columns, n - row * columns);
    return {
      x: ((i % columns) - (inRow - 1) / 2) * cw,
      y: (row - (rows - 1) / 2) * ch - label / 2,
      scale,
      turn: 0,
    };
  });
}

/** Folds of the strip on a pack: a little aslant, so that it curls up and away. */
const STRIP = 20;
const stripFolds = (w: number): Fold[] =>
  Array.from({ length: STRIP }, (_, k) => ({ x: (k / STRIP) * w, y: 0, dx: 0.2, dy: 0.98 }));
/** How the strip hangs when `part` of it is torn off, from the right to the left. */
export function curl(part: number, folds = STRIP): number[] {
  const over = (s: number) => (s <= 0 ? 0 : 3.35 * (1 - Math.exp(-s / 0.17)));
  const tear = 1 - part;
  return Array.from({ length: folds }, (_, k) =>
    k ? over((k + 0.5) / folds - tear) - over((k - 0.5) / folds - tear) : 0,
  );
}
/** The teeth of a cut edge and the rough line of a tear, the same for one pack every time. */
function outlines(w: number, h: number, tear: number, seed: number) {
  const rough = (i: number) => {
    const v = Math.sin((i + 1) * 12.9898 + seed * 78.233) * 43758.5453;
    return v - Math.floor(v) - 0.5;
  };
  const teeth = 22;
  const zig = (y: number, by: number) =>
    Array.from(
      { length: teeth * 2 + 1 },
      (_, i) => [(i / (teeth * 2)) * w, y + (i % 2 ? by : 0)] as const,
    );
  // A notch on both sides says where to begin.
  const line = Array.from(
    { length: 45 },
    (_, i) =>
      [
        7 + (i / 44) * (w - 14),
        tear + rough(i) * h * 0.009 + Math.sin(i / 5 + seed) * h * 0.004,
      ] as const,
  );
  const ends = (by: number) => [[0, tear + by] as const, ...line, [w, tear + by] as const];
  return {
    whole: [
      ...zig(0, h * 0.012),
      [w, tear - 5] as const,
      [w - 7, tear] as const,
      [w, tear + 5] as const,
      ...[...zig(h, -h * 0.012)].reverse(),
      [0, tear + 5] as const,
      [7, tear] as const,
      [0, tear - 5] as const,
    ],
    strip: [...zig(0, h * 0.012), ...[...ends(-5)].reverse()],
    body: [...ends(5), ...[...zig(h, -h * 0.012)].reverse()],
  };
}
const outline = (p: readonly (readonly [number, number])[]) =>
  `polygon(${p.map(([x, y]) => `${x.toFixed(2)}px ${y.toFixed(2)}px`).join(",")})`;
const RIDGES =
  "repeating-linear-gradient(90deg,rgb(0 0 0/0.24) 0 1.5px,rgb(0 0 0/0.08) 1.5px 3px,#0000 3px 5px)";

/** What is printed on the wrapper, with its seals. Matte: light falls on it, nothing shines. */
function Wrapper({ front }: { front: React.ReactNode }) {
  return (
    <>
      <span className="absolute inset-0 flex flex-col">{front}</span>
      <span
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg,rgb(0 0 0/0.28),rgb(0 0 0/0.07) 7%,#0000 22%,#0000 52%,rgb(0 0 0/0.06) 86%,rgb(0 0 0/0.26)),linear-gradient(180deg,#0000 70%,rgb(0 0 0/0.14))",
        }}
      />
      {["top-0", "bottom-0"].map((side) => (
        <span
          key={side}
          aria-hidden
          className={cn("absolute inset-x-0 h-[7%]", side)}
          style={{
            background: `${RIDGES},rgb(0 0 0/0.08)`,
            boxShadow:
              side === "top-0" ? "0 1.5px 0 rgb(0 0 0/0.22)" : "0 -1.5px 0 rgb(0 0 0/0.22)",
          }}
        />
      ))}
    </>
  );
}
type Size = { w: number; h: number };
/**
 * Feels the hand for what it lies on. The open hand and the like are handed down to everything in an element, and on a
 * picture of some hundred shapes that would cost a frame each time they change.
 */
const Grab = () => (
  <span aria-hidden className="pointer-events-auto absolute inset-0 cursor-grab touch-none" />
);
/** What a card is told is often the same again. Then it is not drawn anew: on each step only those that do something else are. */
function same<T extends object>(a: T, b: T): boolean {
  const keys = Object.keys(a) as (keyof T)[];
  return (
    keys.length === Object.keys(b).length &&
    keys.every((k) => {
      const [x, y] = [a[k], b[k]];
      if (Object.is(x, y)) return true;
      // Places and sizes are made anew, with the same numbers in them.
      return (
        (k === "seat" || k === "size") &&
        typeof x === "object" &&
        typeof y === "object" &&
        !!x &&
        !!y &&
        same(x, y)
      );
    })
  );
}
/** A sealed pack. Pull along its upper edge from either side and the foil comes off in a strip; it stays as far torn as you left it. */
const Sealed = React.memo(function Sealed({
  pack,
  size,
  seat,
  step,
  off: far,
  open,
  away,
  onOpen,
  onMoment,
  auto,
}: {
  pack: Pack;
  size: Size;
  seat: number;
  step: number;
  off: number;
  open: boolean;
  away: boolean;
  onOpen: () => void;
  onMoment: (m: PackMoment) => void;
  auto: number;
}) {
  const { w, h } = size;
  const tear = h * 0.115;
  const shapes = React.useMemo(
    () => outlines(w, h, tear, pack.id.length + (pack.id.codePointAt(pack.id.length - 1) ?? 0)),
    [w, h, tear, pack.id],
  );
  const face = React.useRef<HTMLDivElement>(null);
  const mirrored = React.useRef<HTMLDivElement>(null);
  /** What is printed on the strips is there a moment after the pack itself. */
  const [printed, setPrinted] = React.useState(false);
  const inner = React.useRef<HTMLDivElement>(null);
  const top = React.useRef<HTMLDivElement>(null);
  /** One strip for each side to pull from, printed before anyone does. */
  const hosts = React.useRef<Record<1 | -1, HTMLDivElement | null>>({ 1: null, [-1]: null });
  const ready = React.useRef(new Map<1 | -1, Sheet>());
  const wrap = React.useRef<HTMLDivElement>(null);
  const body = React.useRef<HTMLDivElement>(null);
  const fell = React.useRef(false);
  const strip = React.useRef<{
    sheet: Sheet;
    dir: 1 | -1;
    part: Spring;
    done: boolean;
    tick: number;
  } | null>(null);
  const press = React.useRef<{
    id: number;
    x: number;
    from: number;
    tears: boolean;
    moved: boolean;
  } | null>(null);
  const tilt = useTilt<HTMLDivElement, HTMLDivElement>({
    max: 7,
    scale: 1.015,
    disabled: seat !== 0 || open,
  });
  const latest = React.useRef({ onOpen, onMoment });
  React.useLayoutEffect(() => {
    latest.current = { onOpen, onMoment };
  });
  React.useEffect(
    () => () => {
      strip.current?.part.stop();
      strip.current?.sheet.remove();
      strip.current = null;
      for (const s of ready.current.values()) s.remove();
      ready.current.clear();
      if (top.current) top.current.style.opacity = "";
      if (wrap.current) wrap.current.style.transform = "";
    },
    [w, h],
  );
  // The rest of the wrapper falls away and leaves the cards.
  React.useLayoutEffect(() => {
    if (!open || fell.current || calm() || !body.current?.animate) return;
    fell.current = true;
    body.current.animate(
      [
        { transform: "translate3d(0,0,0)", opacity: 1, easing: "cubic-bezier(.3,0,.7,.4)" },
        {
          transform: `translate3d(0,${h * 0.14}px,0) rotate(-0.8deg)`,
          opacity: 1,
          offset: 0.3,
          easing: "cubic-bezier(.5,.1,.9,.6)",
        },
        {
          transform: `translate3d(${-w * 0.08}px,${h * 1.25}px,0) rotate(-7deg)`,
          opacity: 1,
          offset: 0.92,
        },
        { transform: `translate3d(${-w * 0.09}px,${h * 1.35}px,0) rotate(-8deg)`, opacity: 0 },
      ],
      { duration: 760, fill: "forwards" },
    );
  }, [open, w, h]);
  const off = () => {
    const s = strip.current;
    if (!s || s.done) return;
    s.done = true;
    latest.current.onMoment("open");
    latest.current.onOpen();
    // The strip is in the hand; the hand lets it go.
    const to = s.dir;
    hosts.current[to]?.animate(
      [
        { transform: `scaleX(${to}) translate3d(0,0,0)`, opacity: 1 },
        {
          transform: `scaleX(${to}) translate3d(${-w * 0.3}px,${-h * 0.16}px,0) rotate(-16deg)`,
          opacity: 1,
          offset: 0.35,
          easing: "cubic-bezier(.4,0,.8,.5)",
        },
        {
          transform: `scaleX(${to}) translate3d(${-w * 0.6}px,${h * 0.95}px,0) rotate(-96deg)`,
          opacity: 1,
          offset: 0.94,
        },
        {
          transform: `scaleX(${to}) translate3d(${-w * 0.62}px,${h * 1.05}px,0) rotate(-100deg)`,
          opacity: 0,
        },
      ],
      { duration: 1050, easing: "cubic-bezier(.2,.8,.4,1)", fill: "forwards" },
    );
  };
  const strips = (dir: 1 | -1) => {
    const [host, front, back] = [
      hosts.current[dir],
      dir > 0 ? face.current : mirrored.current,
      inner.current,
    ];
    if (!host || !front || !back) return null;
    const shape =
      dir > 0 ? shapes.strip : shapes.strip.map(([x, y]) => [w - x, y] as const).reverse();
    const folds = stripFolds(w);
    return new Sheet(host, { w, h, folds, front, back, shape, dark: 0.42, patient: true });
  };
  // While nobody pulls and the browser has nothing else to do, the strips are printed a piece at a time.
  React.useEffect(() => {
    if (seat || open || calm()) return;
    let on = true;
    const more = () => {
      if (!on || strip.current) return;
      if (!printed) return React.startTransition(() => setPrinted(true));
      for (const dir of [-1, 1] as const) {
        const there = ready.current.get(dir);
        if (there?.print(1)) continue;
        if (!there) {
          const sheet = strips(dir);
          if (!sheet) return;
          sheet.rest(curl(0));
          ready.current.set(dir, sheet);
        }
        return idle(more);
      }
    };
    idle(more);
    return () => {
      on = false;
    };
  }, [seat, open, printed, w, h]);
  /** `dir` 1 tears from the right to the left, -1 from the left to the right. */
  const begin = (dir: 1 | -1) => {
    if (strip.current) return strip.current;
    if (!printed) flushSync(() => setPrinted(true));
    const sheet = ready.current.get(dir) ?? strips(dir);
    if (!sheet) return null;
    ready.current.delete(dir);
    sheet.bend(curl(0));
    const s = {
      sheet,
      dir,
      done: false,
      tick: 0,
      part: new Spring(0, { stiffness: 420, damping: 36 }, (at) => {
        sheet.bend(curl(at));
        if (wrap.current)
          wrap.current.style.transform = `rotate(${(at * dir * 1.6).toFixed(3)}deg) translate3d(${(at * dir * 5).toFixed(2)}px,0,0)`;
        if (at - s.tick > 0.05) {
          s.tick = at;
          latest.current.onMoment("tear");
        }
        if (at > 0.985) off();
      }),
    };
    strip.current = s;
    // The strip lies exactly on what it takes the place of; that goes once the strip was painted.
    const painted = () => {
      if (strip.current !== s) return;
      if (!sheet.ready) {
        sheet.bend(curl(s.part.at));
        return requestAnimationFrame(painted);
      }
      requestAnimationFrame(() => {
        if (top.current && strip.current === s) top.current.style.opacity = "0";
      });
    };
    requestAnimationFrame(painted);
    return s;
  };
  const whole = (dir: 1 | -1 = -1) => {
    if (seat || open) return;
    if (calm()) return latest.current.onOpen();
    begin(dir)?.part.to(1.02, { set: { stiffness: 34, damping: 11 } });
  };
  React.useEffect(() => {
    if (auto && !strip.current?.done) whole(strip.current?.dir ?? -1);
  }, [auto]);
  const hand =
    seat || open
      ? {}
      : {
          onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => {
            if (e.button !== 0) return;
            const r = e.currentTarget.getBoundingClientRect();
            const y = (e.clientY - r.top) / r.height;
            e.currentTarget.setPointerCapture(e.pointerId);
            press.current = {
              id: e.pointerId,
              x: e.clientX,
              from: (e.clientX - r.left) / r.width,
              tears: y < 0.34,
              moved: false,
            };
            onMoment("grab");
          },
          onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => {
            const p = press.current;
            if (!p || p.id !== e.pointerId) return;
            const gone = e.clientX - p.x;
            if (!p.moved) {
              if (Math.abs(gone) < 6) return;
              p.moved = true;
            }
            if (!p.tears || calm()) return;
            const s = strip.current ?? begin(gone < 0 ? 1 : -1);
            if (!s || s.done) return;
            // The tear is under the finger, and what is torn stays torn.
            const start = s.dir > 0 ? Math.max(0.7, p.from) : Math.min(0.3, p.from);
            const now = start + gone / w;
            const part = s.dir > 0 ? 1 - now : now;
            if (part > s.part.target)
              s.part.to(part > 0.93 ? 1.02 : part, { set: { stiffness: 420, damping: 36 } });
          },
          onPointerUp: (e: React.PointerEvent<HTMLDivElement>) => {
            const p = press.current;
            press.current = null;
            if (!p || p.id !== e.pointerId) return;
            if (!p.moved || calm()) return whole(p.from < 0.5 ? -1 : 1);
            if ((strip.current?.part.target ?? 0) > 0.7) whole(strip.current?.dir);
          },
          onPointerCancel: () => {
            press.current = null;
          },
        };
  const box = { width: w, height: h };
  return (
    <div
      ref={tilt.area}
      data-slot="pack"
      className={cn(
        "pointer-events-none absolute top-1/2 left-1/2 transition-[translate,rotate,scale] duration-[calc(var(--m-box)*2.2)] ease-(--ease) motion-reduce:transition-none",
        open && "motion-reduce:hidden",
      )}
      style={{
        ...box,
        marginLeft: -w / 2,
        marginTop: -h / 2 - 20,
        zIndex: open ? 88 : 30 - seat,
        translate: `${seat * step + (away ? far : 0)}px ${seat * -7}px`,
        rotate: `${seat * 5 + (away ? 9 : 0)}deg`,
        scale: String(1 - seat * 0.05),
        opacity: seat > 2 ? 0 : 1,
      }}
      {...hand}
    >
      <div ref={tilt.ref} className="absolute inset-0 will-change-transform">
        <div ref={wrap} className="absolute inset-0 will-change-transform">
          <span
            aria-hidden
            className={cn(
              "absolute inset-x-[4%] top-[14%] bottom-[2%] transition-opacity duration-(--m-fast)",
              open && "opacity-0",
            )}
            style={{ boxShadow: "0 18px 30px rgb(20 12 20/0.34)" }}
          />
          <div
            ref={body}
            className="absolute inset-0 will-change-transform"
            style={{ clipPath: outline(shapes.body) }}
          >
            {/* Where it tore, the foil under the print shows. */}
            <span className="absolute inset-0 bg-[#d9dade]" />
            <div
              className="absolute inset-0"
              style={{ clipPath: outline(shapes.body), top: 1.6, bottom: -1.6 }}
            >
              <div className="absolute inset-x-0" style={{ top: -1.6, height: h }}>
                <Wrapper front={pack.front} />
              </div>
            </div>
          </div>
          {/* Whole until it is touched: the tear does not show before it is there. */}
          <div
            ref={top}
            className={cn("absolute inset-0", open && "opacity-0")}
            style={{ clipPath: outline(shapes.whole) }}
          >
            <Wrapper front={pack.front} />
          </div>
          {seat === 0 && (
            <>
              {printed && (
                <div className="invisible absolute inset-0" aria-hidden>
                  <div ref={face} className="absolute inset-0">
                    <Wrapper front={pack.front} />
                  </div>
                  <div ref={mirrored} className="absolute inset-0">
                    <div className="absolute inset-0 -scale-x-100">
                      <Wrapper front={pack.front} />
                    </div>
                  </div>
                  <div
                    ref={inner}
                    className="absolute inset-0"
                    style={{
                      background: `${RIDGES} 0 0/100% 7% no-repeat,linear-gradient(90deg,#b4b7be,#cfd1d6 30%,#bfc2c8 62%,#aeb1b8)`,
                    }}
                  />
                </div>
              )}
              <div
                className="pointer-events-none absolute inset-0"
                style={{ perspective: 900, perspectiveOrigin: "50% 20%" }}
              >
                {([1, -1] as const).map((dir) => (
                  <div
                    key={dir}
                    ref={(e) => {
                      hosts.current[dir] = e;
                    }}
                    className="absolute inset-0 [transform-style:preserve-3d]"
                    style={{ transform: `scaleX(${dir})` }}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
      {seat === 0 && !open && <Grab />}
    </div>
  );
}, same);
const SOFT = { stiffness: 190, damping: 23 };
type Mover = { x: Spring; y: Spring; scale: Spring; turn: Spring; flip: Spring };
/** One card on its way from the pack to the pile, to the row and to its place at the end. */
const Card = React.memo(function Card({
  card,
  back,
  size,
  seat,
  open,
  ahead,
  fade,
  order,
  flipped,
  level,
  hold,
  wait,
  onTurn,
  onNext,
}: {
  card: PackCard;
  back: React.ReactNode;
  size: Size;
  seat: Seat;
  open: boolean;
  ahead: boolean;
  fade: boolean;
  order: number;
  flipped: boolean;
  level: number;
  /** On top of the pile: it goes with the hand. */
  hold: boolean;
  wait: number;
  onTurn: (dir: 1 | -1) => void;
  onNext: () => void;
}) {
  const el = React.useRef<HTMLDivElement>(null);
  const inner = React.useRef<HTMLDivElement>(null);
  const [m] = React.useState<Mover>(() => {
    const place = () => {
      if (!el.current) return;
      const over = Math.sin(Math.PI * Math.min(1, Math.abs(m.flip.at)));
      el.current.style.transform = `translate3d(${m.x.at.toFixed(2)}px,${(m.y.at - over * 12).toFixed(2)}px,0) rotate(${m.turn.at.toFixed(3)}deg) scale(${(m.scale.at * (1 + over * 0.07)).toFixed(4)})`;
    };
    const flip = (at: number) => {
      if (inner.current) inner.current.style.transform = `rotateY(${(at * 180).toFixed(2)}deg)`;
      place();
    };
    const s = (at: number, paint: (at: number) => void) => new Spring(at, SOFT, paint);
    return {
      x: s(seat.x, place),
      y: s(seat.y, place),
      scale: s(seat.scale, place),
      turn: s(seat.turn, place),
      flip: s(flipped ? 1 : 0, flip),
    };
  });
  const press = React.useRef<{
    id: number;
    x: number;
    y: number;
    t: number;
    moved: boolean;
    f: number;
  } | null>(null);
  const side = React.useRef<1 | -1>(1);
  React.useEffect(() => () => Object.values(m).forEach((s) => s.stop()), [m]);
  React.useLayoutEffect(() => {
    const go = () => {
      m.x.to(seat.x, { set: SOFT });
      m.y.to(seat.y, { set: SOFT });
      m.turn.to(seat.turn, { set: SOFT });
      m.scale.to(seat.scale, { set: SOFT });
      // The rarer, the longer it takes to come round.
      m.flip.to(flipped ? side.current : 0, {
        set: [
          { stiffness: 170, damping: 19 },
          { stiffness: 110, damping: 16 },
          { stiffness: 62, damping: 13 },
          { stiffness: 34, damping: 10 },
        ][hold ? level : 0],
      });
    };
    if (!wait || calm()) return go();
    const t = setTimeout(go, wait);
    return () => clearTimeout(t);
  }, [seat.x, seat.y, seat.scale, seat.turn, flipped, wait]);
  React.useLayoutEffect(() => {
    m.x.paint(m.x.at, 0);
    m.flip.paint(m.flip.at, 0);
  });
  const hand = hold
    ? {
        onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => {
          if (e.button !== 0) return;
          press.current = {
            id: e.pointerId,
            x: e.clientX,
            y: e.clientY,
            t: e.timeStamp,
            moved: false,
            f: m.flip.at,
          };
          e.currentTarget.setPointerCapture(e.pointerId);
          m.scale.to(seat.scale * 0.975);
        },
        onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => {
          const p = press.current;
          if (!p || p.id !== e.pointerId) return;
          const [dx, dy] = [e.clientX - p.x, e.clientY - p.y];
          if (!p.moved && Math.hypot(dx, dy) < 6) return;
          p.moved = true;
          if (calm()) return;
          const set = { stiffness: 700, damping: 48 };
          if (flipped) {
            m.x.to(seat.x + dx, { set });
            m.y.to(seat.y + dy * 0.35, { set });
            m.turn.to(dx / 17, { set });
          } else {
            // Turned by hand: it can be looked under, and laid back.
            m.flip.to(Math.max(-1, Math.min(1, dx / (size.w * 1.05))), { set });
            m.y.to(seat.y + dy * 0.12, { set });
          }
        },
        onPointerUp: (e: React.PointerEvent<HTMLDivElement>) => {
          const p = press.current;
          press.current = null;
          if (!p || p.id !== e.pointerId) return;
          const dx = e.clientX - p.x;
          const speed = p.moved ? (flipped ? m.x.speed / 600 : m.flip.speed / 2.4) : 0;
          m.scale.to(seat.scale, { set: SOFT });
          if (!flipped) {
            const dir = p.moved ? (Math.sign(m.flip.at || dx) as 1 | -1) || 1 : 1;
            if (!p.moved || Math.abs(m.flip.at) > 0.42 || Math.abs(speed) > 0.7 || calm()) {
              side.current = dir;
              return onTurn(dir);
            }
            m.flip.to(0, { set: { stiffness: 170, damping: 19 } });
            m.y.to(seat.y);
          } else if (!p.moved || Math.abs(dx) > size.w * 0.3 || Math.abs(speed) > 1) onNext();
          else {
            m.x.to(seat.x, { set: SOFT });
            m.y.to(seat.y, { set: SOFT });
            m.turn.to(seat.turn, { set: SOFT });
          }
        },
        onPointerCancel: () => {
          press.current = null;
          m.flip.to(flipped ? side.current : 0, { set: SOFT });
          m.x.to(seat.x, { set: SOFT });
          m.y.to(seat.y, { set: SOFT });
          m.turn.to(seat.turn, { set: SOFT });
        },
      }
    : {};
  return (
    <div
      ref={el}
      data-slot="pack-card"
      className={cn("pointer-events-none absolute top-1/2 left-1/2 will-change-transform")}
      style={{
        width: size.w,
        height: size.h,
        marginLeft: -size.w / 2,
        marginTop: -size.h / 2,
        zIndex: order,
        // The first ones are painted before the pack is torn.
        opacity: open ? 1 : ahead ? 0.001 : 0,
        transition: fade ? "opacity 160ms" : "none",
      }}
      {...hand}
    >
      <div className="absolute inset-0 perspective-[1100px]">
        <div ref={inner} className="absolute inset-0 will-change-transform transform-3d">
          <div className="absolute inset-0 rounded-[6%/4.3%] shadow-[0_4px_12px_rgb(20_12_20/0.26)] backface-hidden">
            {back}
          </div>
          <div className="absolute inset-0 rotate-y-180 rounded-[6%/4.3%] shadow-[0_4px_12px_rgb(20_12_20/0.26)] backface-hidden">
            {card.face}
          </div>
        </div>
      </div>
      {hold && <Grab />}
    </div>
  );
}, same);
/** Bits of cut paper that fly up and come down. */
function burst(host: HTMLElement | null, color: string, count: number, reach: number) {
  if (!host || calm() || !host.animate) return;
  const shapes = [
    "polygon(0 0,100% 0,100% 100%,0 100%)",
    "polygon(50% 0,100% 100%,0 100%)",
    "polygon(0 0,100% 50%,0 100%)",
    "circle(50%)",
  ];
  const inks = [
    color,
    `color-mix(in oklab,${color} 55%,#F7ECD8)`,
    "#F7ECD8",
    `color-mix(in oklab,${color} 78%,black)`,
  ];
  for (let i = 0; i < count; i++) {
    const bit = document.createElement("i");
    const size = 6 + Math.random() * 8;
    bit.style.cssText = `position:absolute;left:50%;top:50%;width:${size}px;height:${size * (0.6 + Math.random() * 0.8)}px;background:${inks[i % 4]};clip-path:${shapes[i % shapes.length]};will-change:transform,opacity`;
    host.append(bit);
    const a = (i / count) * Math.PI * 2 + Math.random() * 0.5;
    const far = reach * (0.55 + Math.random() * 0.7);
    const [x, y] = [Math.cos(a) * far, Math.sin(a) * far * 0.85 - reach * 0.25];
    const spin = (Math.random() - 0.5) * 900;
    const run = bit.animate(
      [
        {
          transform: "translate3d(0,0,0) scale(.4)",
          opacity: 1,
          easing: "cubic-bezier(.12,.7,.3,1)",
        },
        {
          transform: `translate3d(${x}px,${y}px,0) rotate(${spin * 0.6}deg)`,
          opacity: 1,
          offset: 0.34,
          easing: "cubic-bezier(.45,0,.85,.7)",
        },
        {
          transform: `translate3d(${x * 1.2}px,${y + reach * 1.1}px,0) rotate(${spin}deg)`,
          opacity: 0,
        },
      ],
      { duration: 1100 + Math.random() * 700, fill: "forwards" },
    );
    run.onfinish = () => bit.remove();
  }
}

/**
 * Packs that are torn open. Pull the strip off, turn each card over by hand or with a press, throw it away to see the next,
 * and at the end all of them lie side by side. There is a button for everything, and with reduced motion each step is
 * simply there.
 */
export function PackOpening({
  packs,
  back,
  rarities = RARITIES,
  cardRatio = 5 / 7,
  height = 580,
  onOpen,
  onReveal,
  onEnd,
  onCard,
  onFinish,
  finishLabel = "Done",
  onMoment,
  className,
  style,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  packs: readonly Pack[];
  /** What is on the back of every card. */
  back: React.ReactNode;
  rarities?: Record<string, Rarity>;
  /** Width of a card for a height of 1. */
  cardRatio?: number;
  /** Of the stage, in pixels. */
  height?: number;
  onOpen?: (pack: Pack) => void;
  onReveal?: (card: PackCard, pack: Pack) => void;
  onEnd?: (pack: Pack) => void;
  /** A card that was chosen at the end. */
  onCard?: (card: PackCard) => void;
  /** After the last pack. */
  onFinish?: () => void;
  finishLabel?: string;
  /** For sounds of your own. */
  onMoment?: (moment: PackMoment) => void;
}) {
  const stage = React.useRef<HTMLDivElement>(null);
  const bits = React.useRef<HTMLDivElement>(null);
  // The closed hand lies over everything. On a card it would be handed down to all that is in it and cost a frame.
  const grip = React.useRef<HTMLSpanElement>(null);
  const letGo = () => {
    if (grip.current) grip.current.style.pointerEvents = "none";
  };
  const width = useWidth(stage);
  const [index, setIndex] = React.useState(0);
  const soon = React.useDeferredValue(index);
  const [s, setS] = React.useState<Flow>({ phase: "sealed", at: 0, up: false });
  const [auto, setAuto] = React.useState(0);
  const [round, setRound] = React.useState(0);
  const [page, setPage] = React.useState(1);
  const pack = packs[index];
  const cards = pack?.cards ?? [];
  const n = cards.length;
  const left = packs.length - index - 1;
  const W = width || 640;
  const narrow = W < 560;

  // Sizes: the open card leaves room for the row under it and the buttons.
  const h = Math.round(Math.min(height - 210, 372, (W * 0.6) / cardRatio));
  const card = { w: Math.round(h * cardRatio), h };
  const wrapper = { w: Math.round(card.w * 1.06), h: Math.round(card.h * 1.13) };
  // Half the width of the last pack behind, which is smaller and leans.
  const reach = 0.45 * (wrapper.w * 0.985 + wrapper.h * 0.174);
  const tiny = Math.min(0.17, (W - 40) / Math.max(1, n) / card.w - 0.02);
  const perPage = narrow ? 9 : 12;
  const shown = cards.slice((page - 1) * perPage, page * perPage);
  const many = n > perPage;
  const seats = spread(shown.length, W - (narrow ? 24 : 56), height - 118 - (many ? 44 : 0), card);
  const topOf = -46;
  const seatOf = (i: number): Seat => {
    if (s.phase === "sealed") return SEALED;
    if (s.phase === "end") {
      const seat = seats[i - (page - 1) * perPage];
      return seat ? { ...seat, y: seat.y - 26 } : { x: 0, y: height * 0.7, scale: 0.3, turn: 0 };
    }
    if (i < s.at)
      return {
        x: (i - (n - 1) / 2) * (card.w * tiny + 8),
        y: height / 2 - 92,
        scale: tiny,
        turn: 0,
      };
    const under = i - s.at;
    const lean = [0, -2.2, 1.7, -1.1][Math.min(3, under)] ?? 0;
    return {
      x: under ? lean * 1.2 : 0,
      y: topOf + Math.min(3, under) * -1.5,
      scale: under ? 0.985 : 1,
      turn: under ? lean : 0,
    };
  };
  const kind = (c?: PackCard) => (c?.rarity ? rarities[c.rarity] : undefined);
  const top = s.phase === "cards" ? cards[s.at] : undefined;
  const rare = kind(top);
  const level = rare?.level ?? 0;
  // Its colour stays while the sun goes down.
  const glow = kind(cards[s.phase === "end" ? n - 1 : s.up ? s.at : s.at - 1])?.color ?? "#8A8F98";
  const say = (m: PackMoment) => onMoment?.(m);
  const go = (did: Parameters<typeof flow>[1]) => {
    const next = flow(s, did, n);
    if (next === s) return;
    setS(next);
    if (did === "turn" && top && pack) {
      say(level ? "rare" : "turn");
      onReveal?.(top, pack);
      if (level)
        setTimeout(
          () => burst(bits.current, rare?.color ?? "#888", [0, 14, 30, 54][level] ?? 0, h * 0.8),
          [0, 200, 330, 520][level],
        );
    }
    if (did === "next") say("next");
    if (next.phase === "end" && pack) {
      say("end");
      setPage(1);
      onEnd?.(pack);
    }
  };
  const opened = () => {
    if (pack) onOpen?.(pack);
    go("open");
  };
  // The same function for as long as the packs are there.
  const act = React.useRef({ go, opened, say });
  React.useLayoutEffect(() => {
    act.current = { go, opened, say };
  });
  const [hands] = React.useState(() => ({
    turn: () => act.current.go("turn"),
    next: () => act.current.go("next"),
    open: () => act.current.opened(),
    say: (m: PackMoment) => act.current.say(m),
  }));
  const nextPack = () => {
    setS({ phase: "sealed", at: 0, up: false });
    setIndex(index + 1);
    setAuto(0);
    setPage(1);
  };
  const main =
    s.phase === "sealed"
      ? { label: "Tear it open", run: () => (width && !calm() ? setAuto(auto + 1) : opened()) }
      : s.phase === "cards"
        ? s.up
          ? { label: s.at + 1 < n ? "Next card" : "See them all", run: () => go("next") }
          : { label: "Turn it over", run: () => go("turn") }
        : left > 0
          ? { label: `Next pack, ${left} left`, run: nextPack }
          : onFinish
            ? {
                label: finishLabel,
                run: () => {
                  setIndex(0);
                  setAuto(0);
                  setRound(round + 1);
                  setS({ phase: "sealed", at: 0, up: false });
                  onFinish();
                },
              }
            : null;
  const words =
    s.phase === "sealed"
      ? `${pack?.label ?? "Pack"}, sealed`
      : s.phase === "cards"
        ? `Card ${s.at + 1} of ${n}${s.up && top ? `: ${top.name}${rare ? `, ${rare.label}` : ""}` : ", face down"}`
        : `${n} cards from ${pack?.label ?? "the pack"}`;
  const big = s.phase === "cards" && s.up && level >= 2;
  return (
    <div
      ref={stage}
      onPointerDownCapture={(e) => {
        if (
          grip.current &&
          (e.target as HTMLElement).closest("[data-slot=pack],[data-slot=pack-card]")
        )
          grip.current.style.pointerEvents = "auto";
      }}
      onPointerUpCapture={letGo}
      onPointerCancelCapture={letGo}
      data-slot="pack-opening"
      role="group"
      aria-label={pack ? `Open ${pack.label}` : "Open packs"}
      className={cn(
        "relative isolate w-full overflow-hidden rounded-[min(var(--r-box),18px)] bg-muted text-foreground select-none",
        className,
      )}
      style={{ height, ...style }}
      {...props}
    >
      {/* The room grows dark behind a rare one, and a sun of paper comes up. */}
      <span
        aria-hidden
        className="absolute inset-0 bg-[#15121c] transition-opacity duration-[calc(var(--m-box)*2.2)] motion-reduce:transition-none"
        style={{ opacity: big ? (level > 2 ? 0.86 : 0.62) : 0 }}
      />
      <span
        aria-hidden
        className="absolute top-1/2 left-1/2 transition-[scale,opacity] duration-[calc(var(--m-box)*4)] ease-[cubic-bezier(.2,1.1,.3,1)] motion-reduce:transition-none"
        style={{
          width: h * 3,
          height: h * 3,
          marginLeft: h * -1.5,
          marginTop: h * -1.5 + topOf,
          scale: big ? "1" : "0.12",
          opacity: big ? 1 : 0,
        }}
      >
        <span
          data-run={big || undefined}
          className="absolute inset-0 rounded-full data-run:animate-[spin_46s_linear_infinite] motion-reduce:animate-none!"
          style={{
            background: `repeating-conic-gradient(${glow} 0 9deg,color-mix(in oklab,${glow} 52%,#15121c) 9deg 18deg)`,
            maskImage: "radial-gradient(circle,#000 22%,rgb(0 0 0/0.55) 42%,#0000 68%)",
          }}
        />
      </span>
      {s.phase === "cards" && !s.up && level > 0 && (
        <span
          key={top?.id}
          aria-hidden
          className="absolute top-1/2 left-1/2 animate-pulse rounded-[18px] motion-reduce:animate-none"
          style={{
            width: card.w,
            height: card.h,
            marginLeft: -card.w / 2,
            marginTop: -card.h / 2 + topOf,
            boxShadow: `0 0 0 4px ${rare?.color},0 0 ${[0, 34, 52, 74][level]}px ${[0, 4, 9, 16][level]}px ${rare?.color}`,
          }}
        />
      )}
      {/* Packs and cards: what lies over what in here is nothing to the buttons. */}
      <div className="absolute inset-0 isolate">
        {width > 0 &&
          packs
            // The fourth is not seen yet. It is there early, so that nothing is made while the next pack comes forward.
            .slice(index, soon + 4)
            .map((p, seat) => (
              <Sealed
                key={`${round} ${p.id}`}
                pack={p}
                size={wrapper}
                seat={seat}
                step={Math.max(0, Math.min(wrapper.w * 0.17, (W / 2 - reach - 6) / 2))}
                off={W / 2 + wrapper.w * 0.8}
                open={s.phase !== "sealed" && seat === 0}
                away={s.phase !== "sealed" && seat > 0}
                auto={seat ? 0 : auto}
                onOpen={hands.open}
                onMoment={hands.say}
              />
            ))}
        {/* The cards of this pack, and those of the next one ahead of time. */}
        {(soon === index ? [index, index + 1] : [index]).map((which) => {
          const one = packs[which];
          const on = which === index;
          const sealed = s.phase === "sealed" || !on;
          return (
            <div className="absolute inset-0" aria-hidden key={`${round} ${one?.id ?? "none"}`}>
              {width > 0 &&
                one?.cards.map((c, i) => (
                  <Card
                    key={c.id}
                    card={c}
                    back={back}
                    size={card}
                    seat={sealed ? SEALED : seatOf(i)}
                    open={
                      !sealed &&
                      (s.phase === "cards" ? i < s.at + 3 : !!seats[i - (page - 1) * perPage])
                    }
                    ahead={sealed && on && i < 3}
                    fade={on && s.phase === "end"}
                    // The pile keeps its order while it is laid out: the card on top stays on top.
                    order={on && i < s.at ? (s.phase === "end" ? 20 + i : 40 + n + i) : 40 + n - i}
                    flipped={!sealed && (s.phase === "end" || i < s.at || (i === s.at && s.up))}
                    level={kind(c)?.level ?? 0}
                    hold={on && s.phase === "cards" && i === s.at}
                    wait={on && s.phase === "end" ? (i % perPage) * 38 : 0}
                    onTurn={hands.turn}
                    onNext={hands.next}
                  />
                ))}
            </div>
          );
        })}
      </div>
      <span
        ref={grip}
        aria-hidden
        className="pointer-events-none absolute inset-0 z-9 cursor-grabbing"
      />
      <div
        ref={bits}
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-1/2 z-6 h-0"
        style={{ marginTop: topOf }}
      />
      {s.phase === "end" && (
        <ul aria-label={words} className="absolute inset-0 z-7 list-none">
          {shown.map((c, i) => {
            const seat = seats[i];
            if (!seat) return null;
            const r = kind(c);
            const [cw, ch] = [card.w * seat.scale, card.h * seat.scale];
            const text = (
              <span className="absolute inset-x-0 top-full flex h-7 items-center justify-center gap-1.5 text-xs font-bold transition-opacity delay-[calc(var(--m-box)*1.4)] duration-[calc(var(--m-box)*1.4)] starting:opacity-0">
                {r && (
                  <span
                    aria-hidden
                    className="size-2 shrink-0 rounded-full"
                    style={{ background: r.color }}
                  />
                )}
                {/* The name is on the card. */}
                <span className="sr-only">{r ? `${c.name}, ` : c.name}</span>
                {r && <span className="truncate">{r.label}</span>}
                {c.mark && (
                  <span className="rounded-(--r-tag) bg-primary px-1.5 text-[10px] text-primary-foreground">
                    {c.mark}
                  </span>
                )}
              </span>
            );
            const box = {
              width: cw,
              height: ch,
              left: `calc(50% + ${seat.x - cw / 2}px)`,
              top: height / 2 + seat.y - 26 - ch / 2,
            };
            return (
              <li key={c.id} className="absolute" style={box}>
                {onCard ? (
                  <button
                    type="button"
                    onClick={() => onCard(c)}
                    className={cn("absolute inset-0 cursor-pointer rounded-[6%/4.3%]", focus)}
                  >
                    {text}
                  </button>
                ) : (
                  text
                )}
              </li>
            );
          })}
        </ul>
      )}
      <div className="absolute inset-x-0 bottom-3.5 z-8 flex flex-col items-center gap-2 px-3">
        {s.phase === "end" && many && (
          <Pagination page={page} total={n} size={perPage} onPageChange={setPage} noun="cards" />
        )}
        <div className="flex flex-wrap items-center justify-center gap-2">
          {main && <Button onClick={main.run}>{main.label}</Button>}
          {s.phase === "cards" && s.at < n - 1 && (
            <Button variant="outline" onClick={() => go("skip")}>
              Skip to all
            </Button>
          )}
        </div>
      </div>
      <p
        className={cn(
          "absolute inset-x-0 top-3 z-8 text-center text-(length:--fs-small) font-semibold tabular-nums transition-colors",
          big ? "text-white" : "text-muted-foreground",
        )}
      >
        <span aria-live="polite">{words}</span>
        {s.phase === "sealed" && (
          <span className="block font-normal">Pull along the upper edge, from either side</span>
        )}
      </p>
    </div>
  );
}
