"use client";
import { cn } from "cn";
import * as React from "react";
import { useSeen } from "@/registry/paradise/hooks/use-seen";
import { useDrag } from "@/registry/paradise/lib/drag";
import { calm } from "@/registry/paradise/lib/spring";

export type MedalMetal = "gold" | "silver" | "bronze";
/** Flat inks: the rim, the field, the line between them and the edge one sees from the side. */
const METAL: Record<MedalMetal, readonly [rim: string, field: string, line: string, edge: string]> =
  {
    gold: ["#DFA02B", "#F0C04F", "#A86F14", "#8A5910"],
    silver: ["#AEB4BC", "#CDD2D8", "#767E89", "#5E6570"],
    bronze: ["#B8703E", "#D4915C", "#81461F", "#683818"],
  };
/** How a medal hangs: the swing of its ribbon, and its own swing on the ring at the end of it. */
export type Swing = { a: number; av: number; b: number; bv: number; y: number; yv: number };
const DROP: Swing = { a: 0.34, av: 0, b: -0.2, bv: 0, y: -1.05, yv: 0 };
/**
 * One step of a medal on its ribbon. `y` is how far it still has to fall, in lengths of the ribbon: it falls freely, and the
 * ribbon stops it with a jerk that shakes the medal.
 */
export function swing(s: Swing, dt: number, hold?: number): Swing {
  let { a, av, b, bv, y, yv } = s;
  const n = Math.max(1, Math.ceil(dt / 0.004));
  const h = dt / n;
  for (let i = 0; i < n; i++) {
    if (y < 0) yv += 15 * h;
    else yv += (-900 * y - 34 * yv) * h;
    const was = y;
    y += yv * h;
    if (was < 0 && y >= 0) bv += (a >= 0 ? 1 : -1) * yv * 0.6;
    if (hold === undefined) av += (-26 * Math.sin(a) - 1.5 * av) * h;
    else av += (420 * (hold - a) - 34 * av) * h;
    a += av * h;
    // The medal comes after the ribbon and is lighter on its ring than the ribbon on its hook.
    bv += (-120 * (b - a) - 5.5 * bv) * h;
    b += bv * h;
  }
  return { a, av, b, bv, y, yv };
}
const still = (s: Swing) =>
  Math.abs(s.a) + Math.abs(s.b) < 0.004 &&
  Math.abs(s.av) + Math.abs(s.bv) < 0.02 &&
  Math.abs(s.y) < 0.001;
/** The rim of a struck medal, with its notches. */
const RIM = Array.from({ length: 48 }, (_, i) => {
  const a = (i / 48) * Math.PI * 2;
  const r = i % 2 ? 49.4 : 46.6;
  return `${i ? "L" : "M"}${(Math.sin(a) * r).toFixed(2)} ${(-Math.cos(a) * r).toFixed(2)}`;
}).join("");

/**
 * A medal that drops on its ribbon, swings and comes to rest, and then its name comes up. Push it and it swings again. With
 * reduced motion it simply hangs there. Give it another `key` to see it again.
 */
export function MedalReveal({
  name,
  note,
  metal = "gold",
  ribbon = ["var(--primary)", "color-mix(in oklab,var(--primary) 55%,#1b1622)"],
  size = 148,
  children,
  onLand,
  onRest,
  className,
  style,
  ...props
}: Omit<React.ComponentProps<"figure">, "children"> & {
  name: React.ReactNode;
  note?: React.ReactNode;
  metal?: MedalMetal;
  /** The ribbon and its two stripes. */
  ribbon?: readonly [string, string];
  /** Of the medal, in pixels. */
  size?: number;
  /** What is struck on it: a picture or a number, on a square. */
  children?: React.ReactNode;
  /** The ribbon is tight: the moment for a sound or confetti. */
  onLand?: () => void;
  onRest?: () => void;
}) {
  const root = React.useRef<HTMLElement>(null);
  const seen = useSeen(root, 0.3);
  const band = React.useRef<HTMLDivElement>(null);
  const disc = React.useRef<HTMLDivElement>(null);
  const now = React.useRef<Swing>({ ...DROP });
  const frame = React.useRef(0);
  const hold = React.useRef<number | undefined>(undefined);
  const [landed, setLanded] = React.useState(false);
  /** It jumps on its ribbon, but it lands once. */
  const down = React.useRef(false);
  const tell = React.useRef({ onLand, onRest });
  React.useLayoutEffect(() => {
    tell.current = { onLand, onRest };
  });
  const long = Math.round(size * 1.15);
  const deg = (r: number) => ((r * 180) / Math.PI).toFixed(3);
  const draw = () => {
    const { a, b, y } = now.current;
    if (band.current)
      band.current.style.transform = `translate3d(0,${(y * (long + size)).toFixed(2)}px,0) rotate(${deg(a)}deg)`;
    if (disc.current) disc.current.style.transform = `rotate(${deg(b - a)}deg)`;
  };
  const go = () => {
    if (frame.current) return;
    let last = performance.now();
    const tick = (t: number) => {
      const before = now.current.y;
      now.current = swing(now.current, Math.min((t - last) / 1000, 0.04), hold.current);
      last = t;
      if (!down.current && before < 0 && now.current.y >= 0) {
        down.current = true;
        setLanded(true);
        tell.current.onLand?.();
      }
      const rests = hold.current === undefined && still(now.current);
      if (rests) now.current = { a: 0, av: 0, b: 0, bv: 0, y: 0, yv: 0 };
      draw();
      frame.current = rests ? 0 : requestAnimationFrame(tick);
      if (rests) tell.current.onRest?.();
    };
    frame.current = requestAnimationFrame(tick);
  };
  React.useLayoutEffect(draw);
  React.useEffect(() => {
    if (!seen) return;
    if (calm()) {
      now.current = { a: 0, av: 0, b: 0, bv: 0, y: 0, yv: 0 };
      draw();
      setLanded(true);
      tell.current.onLand?.();
      tell.current.onRest?.();
      return;
    }
    go();
    return () => {
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    };
  }, [seen]);
  const drag = useDrag({
    move: (d) => {
      if (calm() || now.current.y < -0.01) return;
      hold.current = Math.max(-1.1, Math.min(1.1, -d.dx / (long + size / 2)));
      go();
    },
    end: (d) => {
      hold.current = undefined;
      if (calm()) return;
      // A tap knocks it.
      if (!d.moved) now.current.av += d.x > 0 ? 2.4 : -2.4;
      go();
    },
  });
  const [rim, field, line, edge] = METAL[metal];
  return (
    <figure
      ref={root}
      data-slot="medal-reveal"
      data-landed={landed || undefined}
      className={cn(
        "group/medal relative flex w-full min-w-0 flex-col items-center overflow-hidden select-none",
        className,
      )}
      style={style}
      {...props}
    >
      <div
        className="relative shrink-0 cursor-grab touch-pan-y"
        style={{ width: size, height: long + size * 0.94 }}
        {...drag}
      >
        <div
          ref={band}
          className="absolute inset-0 origin-top will-change-transform"
          // It hangs above the edge until it is let go.
          style={{ transform: "translate3d(0,-130%,0)" }}
        >
          <svg
            viewBox="-50 0 100 115"
            aria-hidden
            className="absolute inset-x-0 top-0 block overflow-visible"
            style={{ height: long, width: size }}
          >
            {/* Two bands that meet in the ring, the left one behind. They go on above the edge, for when it swings. */}
            <path d="M-48.200-62H-20.700L9 104H-9Z" fill={ribbon[1]} />
            <path d="M-43-62h3.600L1.500 104h-3Z" fill={ribbon[0]} opacity="0.55" />
            <path d="M48.200-62H20.700L-9 104H9Z" fill={ribbon[0]} />
            <path d="M43-62h-3.600L-1.500 104h3Z" fill={ribbon[1]} opacity="0.7" />
          </svg>
          <div
            ref={disc}
            className="absolute left-0 will-change-transform"
            style={{
              top: long - size * 0.13,
              width: size,
              height: size,
              transformOrigin: "50% 3%",
            }}
          >
            <svg viewBox="-54 -56 108 112" aria-hidden className="absolute inset-0 size-full">
              <circle cy="-48" r="6.500" fill="none" stroke={line} strokeWidth="3.500" />
              <path d={RIM} fill={edge} transform="translate(0 3.200)" />
              <path d={RIM} fill={rim} />
              <circle r="38.500" fill={line} />
              <circle r="37" cy="0.900" fill={field} />
              <circle r="33" fill="none" stroke={line} strokeWidth="1" strokeDasharray="1 3.300" />
            </svg>
            <div
              className="absolute inset-[26%] grid place-items-center [&>svg]:size-full"
              style={{ color: edge }}
            >
              {children}
            </div>
          </div>
        </div>
      </div>
      <figcaption className="mt-4 flex translate-y-2 flex-col items-center gap-1 text-center opacity-0 transition-[opacity,translate] duration-[calc(var(--m-box)*1.6)] ease-(--ease) group-data-landed/medal:translate-y-0 group-data-landed/medal:opacity-100 motion-reduce:transition-none">
        <span className="font-heading text-xl font-(weight:--w-title) tracking-(--track-title)">
          {name}
        </span>
        {note && <span className="max-w-[40ch] text-muted-foreground">{note}</span>}
      </figcaption>
    </figure>
  );
}
