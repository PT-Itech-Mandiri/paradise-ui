"use client";
import { cn } from "cn";
import * as React from "react";
import { useFeel } from "@/registry/paradise/lib/click-sound";
import { byKey, snap, useDrag, useValue } from "@/registry/paradise/lib/drag";
import { hand, housing, paint, ring, TONE, type Tone } from "@/registry/paradise/lib/paint";
import { useSpring } from "@/registry/paradise/lib/spring";

const SWEEP = 280;
const TURN = { stiffness: 700, damping: 40 };
const COAST = { stiffness: 120, damping: 20 };
const at = (deg: number, r: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [Number((Math.cos(a) * r).toFixed(2)), Number((Math.sin(a) * r).toFixed(2))] as const;
};
/** The grip: flutes round the edge, as deep as a finger needs. */
const FLUTES = 18;
const GRIP = (() => {
  const step = 360 / FLUTES;
  const all = Array.from({ length: FLUTES }, (_, i) => {
    const [a, b, c] = [at(i * step, 53), at(i * step + step * 0.62, 53), at((i + 1) * step, 53)];
    const dip = at(i * step + step * 0.81, 48.4);
    return `${i ? "" : `M${a.join(" ")}`}A53 53 0 0 1 ${b.join(" ")}Q${dip.join(" ")} ${c.join(" ")}`;
  });
  return `${all.join("")}Z`;
})();
/** From one place to another the short way round, in degrees. */
const round = (a: number, b: number) => ((b - a + 540) % 360) - 180;

/**
 * A knob for a value on a scale. It turns with the finger round it, keeps going a little when it is spun, and gives way
 * softly at both ends. The light stays where it is while the flutes turn under it.
 */
export function RotaryKnob({
  label,
  value: given,
  defaultValue,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  marks = 5,
  format = String,
  tone = "ink",
  disabled = false,
  className,
}: {
  label: string;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** How many numbers stand round it. */
  marks?: number;
  format?: (value: number) => string;
  tone?: Tone;
  disabled?: boolean;
  className?: string;
}) {
  const range = { min, max, step };
  const [value, set, now] = useValue(given, defaultValue ?? min, onValueChange);
  const angle = (v: number) => ((v - min) / (max - min || 1)) * SWEEP - SWEEP / 2;
  const top = React.useRef<SVGGElement>(null);
  const low = React.useRef<SVGGElement>(null);
  const play = useFeel();
  const turn = useSpring(angle(value), TURN, (deg) => {
    for (const el of [top.current, low.current])
      if (el) el.style.transform = `rotate(${deg.toFixed(2)}deg)`;
  });
  const held = React.useRef<{ last: number; deg: number; t: number; speed: number } | null>(null);
  React.useEffect(() => {
    if (!held.current) turn.to(angle(value), { set: TURN });
  });
  const go = (to: number) => {
    const next = snap(to, range);
    if (!set(next)) return;
    play(next === min || next === max ? "stop" : "notch", {
      at: (next - min) / (max - min || 1),
      loud: 0.85,
    });
  };
  const from = (deg: number) => ((deg + SWEEP / 2) / SWEEP) * (max - min) + min;
  const finger = (d: { x: number; y: number }) => (Math.atan2(d.y, d.x) * 180) / Math.PI;
  const drag = useDrag({
    disabled,
    start: (d, e) => {
      held.current = { last: finger(d), deg: angle(now.current), t: e.timeStamp, speed: 0 };
    },
    move: (d, e) => {
      const h = held.current;
      if (!h) return;
      const f = finger(d);
      const by = round(h.last, f);
      const s = Math.max(0.001, (e.timeStamp - h.t) / 1000);
      h.speed = h.speed * 0.6 + (by / s) * 0.4;
      h.last = f;
      h.t = e.timeStamp;
      h.deg += by;
      const end = SWEEP / 2;
      // Past the end it goes on, ever harder, by a few degrees.
      const over = Math.max(0, Math.abs(h.deg) - end);
      const shown =
        Math.sign(h.deg) * (Math.min(Math.abs(h.deg), end) + 7 * (1 - Math.exp(-over / 30)));
      go(from(h.deg));
      turn.to(shown, { set: { stiffness: 2000, damping: 80 } });
    },
    end: () => {
      const h = held.current;
      held.current = null;
      if (h && Math.abs(h.speed) > 220) {
        go(from(h.deg + h.speed * 0.11));
        turn.to(angle(now.current), { set: COAST });
      } else turn.to(angle(now.current), { set: TURN });
    },
  });
  const ticks = Math.max(1, (marks - 1) * 5);
  return (
    <div
      data-slot="rotary-knob"
      data-feel=""
      className={cn(
        housing,
        "inline-flex w-44 flex-col items-center gap-1 text-center",
        disabled && "opacity-50",
        className,
      )}
    >
      <div
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={format(value)}
        aria-disabled={disabled || undefined}
        {...drag}
        onKeyDown={(e) => {
          const to = byKey(e.key, value, range);
          if (to === undefined || disabled) return;
          e.preventDefault();
          go(to);
        }}
        className={cn(
          TONE[tone],
          paint,
          ring,
          hand,
          "size-44 cursor-grab touch-none rounded-full focus-visible:outline-offset-0 active:cursor-grabbing aria-disabled:cursor-not-allowed",
        )}
      >
        <svg viewBox="-100 -100 200 200" aria-hidden className="size-full overflow-visible">
          {Array.from({ length: ticks + 1 }, (_, i) => {
            const deg = (i / ticks) * SWEEP - SWEEP / 2;
            const big = i % 5 === 0;
            const v = min + ((max - min) * i) / ticks;
            const [[x1, y1], [x2, y2], [tx, ty]] = [
              at(deg, big ? 65 : 68),
              at(deg, 74),
              at(deg, 87),
            ];
            return (
              // oxlint-disable-next-line react/no-array-index-key
              <g key={i}>
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  strokeLinecap="round"
                  strokeWidth={big ? 3 : 2}
                  className={cn(
                    "transition-[stroke] duration-(--m-fast) motion-reduce:transition-none",
                    v <= value + 1e-6 ? "stroke-foreground" : "stroke-(--tray)",
                  )}
                />
                {big && (
                  <text
                    x={tx}
                    y={ty + 4}
                    textAnchor="middle"
                    className="fill-muted-foreground text-[11.5px] font-bold tabular-nums"
                  >
                    {Number(v.toFixed(2))}
                  </text>
                )}
              </g>
            );
          })}
          <circle cy={2} r={59} className="fill-(--tray)" />
          <ellipse cy={13} rx={52} ry={51} fill="#000" opacity={0.22} />
          <g transform="translate(0 7)">
            <g ref={low}>
              <path d={GRIP} className="fill-(--foot)" />
            </g>
          </g>
          <g transform="translate(0 -2)">
            <g ref={top}>
              <path d={GRIP} className="fill-(--wall)" />
              <circle r={42} className="fill-(--cap)" />
              <rect x={-2.4} y={-51} width={4.8} height={24} rx={2.4} className="fill-(--on)" />
            </g>
            {/* The cap is a little hollow. Its shade comes from above and stays there. */}
            <path d="M-42 0a42 42 0 0 1 84 0a42 38.5 0 0 0 -84 0z" fill="#000" opacity={0.16} />
            <circle
              r={42}
              fill="none"
              className="stroke-(--foot)"
              strokeWidth={1.2}
              opacity={0.7}
            />
          </g>
        </svg>
      </div>
      <span aria-hidden className="-mt-3 text-lg leading-tight font-extrabold tabular-nums">
        {format(value)}
      </span>
      <span aria-hidden className="text-sm font-semibold text-foreground/75">
        {label}
      </span>
    </div>
  );
}
