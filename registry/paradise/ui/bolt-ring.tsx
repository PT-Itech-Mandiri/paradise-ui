"use client";
import { cn } from "cn";
import * as React from "react";
import { useFeel } from "@/registry/paradise/lib/click-sound";
import { Turn } from "@/registry/paradise/lib/motion";
import { housing, paint, TONE, type Tone } from "@/registry/paradise/lib/paint";
import { useSpring } from "@/registry/paradise/lib/spring";

const DRIVE = { stiffness: 150, damping: 21 };
/** The order a fitter takes: the next bolt is the one furthest from all that are tight, so the flange closes evenly. */
export function crosswise(n: number): number[] {
  const apart = (a: number, b: number) => Math.min(Math.abs(a - b), n - Math.abs(a - b));
  const all = [0];
  while (all.length < n) {
    const free = Array.from({ length: n }, (_, i) => i).filter((i) => !all.includes(i));
    const worth = (i: number) =>
      Math.min(...all.map((t) => apart(i, t))) * n + apart(i, all.at(-1) ?? 0);
    all.push(free.reduce((best, i) => (worth(i) > worth(best) ? i : best)));
  }
  return all;
}
/** A hexagon bolt from above. Loose it stands high and grey, tight it lies on the flange with a stripe of paint across. */
function Bolt({
  x,
  y,
  tight,
  wait,
  size,
}: {
  x: number;
  y: number;
  tight: boolean;
  wait: number;
  size: number;
}) {
  const head = React.useRef<SVGGElement>(null);
  const shadow = React.useRef<SVGGElement>(null);
  const mark = React.useRef<SVGPathElement>(null);
  const turn = useSpring(tight ? 1 : 0, DRIVE, (at) => {
    const up = Math.max(0, 1 - at);
    if (head.current)
      head.current.style.transform = `translate(0, ${(-up * 6).toFixed(2)}px) rotate(${(at * 180).toFixed(1)}deg)`;
    if (shadow.current)
      shadow.current.style.transform = `translate(${(up * 4).toFixed(2)}px, ${(1.5 + up * 6).toFixed(2)}px)`;
    if (mark.current) mark.current.style.opacity = Math.max(0, Math.min(1, at * 5 - 4)).toFixed(2);
  });
  React.useEffect(() => {
    const t = window.setTimeout(() => turn.to(tight ? 1 : 0), wait);
    return () => clearTimeout(t);
  }, [tight, wait, turn]);
  const hex = "M10 0L5 8.66h-10L-10 0L-5 -8.66h10z";
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${size})`}>
      <circle r={13} className="fill-[#8f959e] dark:fill-[#50545c]" />
      <g ref={shadow} opacity={0.24}>
        <path d={hex} fill="#000" />
      </g>
      <g ref={head}>
        <path d={hex} fill="#4b4f57" />
        <circle r={7.4} fill="#646973" />
        <path ref={mark} d="M-9 -1.7h18v3.4h-18z" className="fill-(--cap)" />
      </g>
    </g>
  );
}

/**
 * Progress in whole steps, as the bolts of a flange: each step tightens one, crosswise, and paints its mark. For papers
 * that have to be there, tests that have to pass, up to sixteen.
 */
export function BoltRing({
  label,
  value,
  max = 8,
  tone = "teal",
  done = "Done",
  className,
}: {
  label: string;
  /** How many steps are through. */
  value: number;
  /** How many there are, 3 to 16. */
  max?: number;
  tone?: Tone;
  /** Under the numbers when all are through. */
  done?: string;
  className?: string;
}) {
  const order = React.useMemo(() => crosswise(max), [max]);
  const play = useFeel();
  const [before, setBefore] = React.useState(value);
  const [from, setFrom] = React.useState(value);
  if (value !== before) {
    setFrom(before);
    setBefore(value);
  }
  const heard = React.useRef(value);
  React.useEffect(() => {
    if (value > heard.current) play(value >= max ? "done" : "bolt");
    heard.current = value;
  }, [value, max, play]);
  const all = value >= max;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={`${value} of ${max}`}
      data-slot="bolt-ring"
      data-feel=""
      className={cn(
        housing,
        TONE[tone],
        paint,
        "relative inline-flex size-44 items-center justify-center",
        className,
      )}
    >
      <svg
        viewBox="-100 -100 200 200"
        aria-hidden
        className="absolute inset-0 size-full overflow-visible"
      >
        <circle cy={7} r={92} fill="#000" opacity={0.16} />
        <circle cy={4} r={94} className="fill-[#7b8189] dark:fill-[#43474e]" />
        <circle r={94} className="fill-[#aab0b8] dark:fill-[#686d76]" />
        {/* The raised face, and the bore in the middle */}
        <circle r={52} className="fill-[#8f959e] dark:fill-[#565b63]" />
        <circle r={46} className="fill-card" />
        <path
          d="M-46 0a46 46 0 0 1 92 0a46 41.5 0 0 0 -92 0z"
          className="fill-foreground"
          opacity={0.18}
        />
        {order.map((place, step) => {
          const a = ((place / max) * 360 - 90) * (Math.PI / 180);
          return (
            <Bolt
              key={place}
              x={Math.cos(a) * 73}
              y={Math.sin(a) * 73}
              size={max > 12 ? 0.86 : 1}
              tight={step < value}
              wait={Math.max(0, step - from) * 110}
            />
          );
        })}
      </svg>
      <span aria-hidden className="relative flex flex-col items-center leading-none">
        <span className="text-[1.45rem] font-extrabold tabular-nums">
          <Turn on={value} className="inline-block">
            {value}
          </Turn>
          <span className="text-sm font-bold text-muted-foreground">/{max}</span>
        </span>
        <Turn
          on={all}
          way="fade"
          className="mt-1 max-w-15 text-center text-[11px] leading-tight font-semibold text-muted-foreground"
        >
          {all ? done : label}
        </Turn>
      </span>
    </div>
  );
}
