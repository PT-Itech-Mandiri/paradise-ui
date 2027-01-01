"use client";
import { cn } from "cn";
import * as React from "react";
import { useFeel } from "@/registry/paradise/lib/click-sound";
import { housing, paint, ring, TONE } from "@/registry/paradise/lib/paint";
import { useSpring } from "@/registry/paradise/lib/spring";

const SWEEP = 270;
const rad = (deg: number) => ((deg - 90) * Math.PI) / 180;
/** Turned from `a` to `b` the short way, in degrees. */
export const turned = (a: number, b: number) => ((b - a + 540) % 360) - 180;

type ValveTone = "red" | "navy" | "yellow" | "teal";

/** Scalloped handwheel outer rim with 5 finger notches, like a cast steel valve wheel. */
const wheelRim = (n: number, r: number, deep: number) => {
  const at = (k: number, d: number) =>
    `${(Math.cos((k / n) * 2 * Math.PI) * d).toFixed(2)} ${(Math.sin((k / n) * 2 * Math.PI) * d).toFixed(2)}`;
  const part = Array.from(
    { length: n },
    (_, i) =>
      `A${r} ${r} 0 0 1 ${at(i + 0.36, r)}Q${at(i + 0.44, r - deep * 0.35)} ${at(i + 0.5, r - deep)}Q${at(i + 0.56, r - deep * 0.35)} ${at(i + 0.64, r)}A${r} ${r} 0 0 1 ${at(i + 1, r)}`,
  );
  return `M${at(0, r)}${part.join("")}Z`;
};

const RIM = wheelRim(5, 63, 4.5);
const SPOKE_ANGLES = [0, 72, 144, 216, 288];

/**
 * A cast handwheel on a flange. It holds back before each notch and drops into the next, and it knocks at both ends.
 */
export function RatchetDial({
  label,
  value: given,
  defaultValue = 3,
  onValueChange,
  min = 0,
  max = 10,
  step = 1,
  unit,
  tone = "red",
  className,
  disabled = false,
}: {
  label: string;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  tone?: ValveTone;
  className?: string;
  disabled?: boolean;
}) {
  const [own, setOwn] = React.useState(defaultValue);
  const value = given ?? own;
  const latest = React.useRef(value);
  React.useLayoutEffect(() => {
    latest.current = value;
  });
  const notches = Math.round((max - min) / step);
  const one = SWEEP / notches;
  const angle = (v: number) => ((v - min) / (max - min)) * SWEEP - SWEEP / 2;
  const knob = React.useRef<SVGGElement>(null);
  const side = React.useRef<SVGGElement>(null);
  const play = useFeel();
  const spring = useSpring(angle(value), { stiffness: 900, damping: 48 }, (at) => {
    for (const el of [knob.current, side.current])
      if (el) el.style.transform = `rotate(${at.toFixed(2)}deg)`;
  });
  const drag = React.useRef<{ last: number; sum: number } | null>(null);
  React.useEffect(() => {
    if (!drag.current) spring.to(angle(value));
  });
  const set = (to: number) => {
    const next = Math.max(min, Math.min(max, Math.round((to - min) / step) * step + min));
    if (next === latest.current) return;
    latest.current = next;
    play(next === min || next === max ? "stop" : "notch", { at: (next - min) / (max - min) });
    setOwn(next);
    onValueChange?.(next);
  };
  const point = (e: React.PointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect();
    return (
      (Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180) /
      Math.PI
    );
  };
  const end = () => {
    if (!drag.current) return;
    drag.current = null;
    spring.to(angle(latest.current));
  };
  const id = React.useId();

  return (
    <div
      data-slot="ratchet-dial"
      data-feel=""
      role="slider"
      tabIndex={disabled ? -1 : 0}
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuetext={unit ? `${value} ${unit}` : undefined}
      aria-disabled={disabled || undefined}
      onPointerDown={(e) => {
        if (disabled || e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = { last: point(e), sum: angle(latest.current) };
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d) return;
        const now = point(e);
        d.sum = Math.max(
          -SWEEP / 2 - one * 0.6,
          Math.min(SWEEP / 2 + one * 0.6, d.sum + turned(d.last, now)),
        );
        d.last = now;
        set(((d.sum + SWEEP / 2) / SWEEP) * (max - min) + min);
        spring.to(angle(latest.current) + (d.sum - angle(latest.current)) * 0.34);
      }}
      onPointerUp={end}
      onPointerCancel={end}
      onKeyDown={(e) => {
        const by = {
          ArrowUp: step,
          ArrowRight: step,
          ArrowDown: -step,
          ArrowLeft: -step,
          PageUp: step * 3,
          PageDown: -step * 3,
        }[e.key];
        const to =
          e.key === "Home"
            ? min
            : e.key === "End"
              ? max
              : by === undefined
                ? undefined
                : value + by;
        if (to === undefined || disabled) return;
        e.preventDefault();
        set(to);
      }}
      className={cn(
        housing,
        TONE[tone],
        paint,
        ring,
        "relative size-44 cursor-grab touch-none rounded-full select-none active:cursor-grabbing aria-disabled:cursor-not-allowed aria-disabled:opacity-50",
        className,
      )}
    >
      <svg viewBox="-100 -100 200 200" aria-hidden className="size-full overflow-visible">
        <defs>
          {/* Mask that cuts 5 clean valve-wheel windows between rim, hub and spokes */}
          <mask id={`${id}-wheel`}>
            <rect x="-100" y="-100" width="200" height="200" fill="black" />
            <path d={RIM} fill="white" />
            <circle r={47} fill="black" />
            <circle r={35} fill="white" />
            {SPOKE_ANGLES.map((deg) => (
              <rect
                key={deg}
                x={-5}
                y={-50}
                width={10}
                height={20}
                rx={3}
                fill="white"
                transform={`rotate(${deg})`}
              />
            ))}
          </mask>
        </defs>
        {/* The flange it stands on, and the well under the wheel */}
        <circle cy={5} r={92} fill="#000" opacity={0.16} />
        <circle cy={2} r={92} className="fill-(--body-dim)" />
        <circle cy={-1} r={91} className="fill-(--body)" />
        <circle r={56} className="fill-(--tray)" />
        <path d="M-56 0a56 56 0 0 1 112 0a56 52 0 0 0 -112 0z" fill="#000" opacity={0.16} />
        {Array.from({ length: notches + 1 }, (_, i) => {
          const a = rad(-SWEEP / 2 + i * one);
          const v = min + i * step;
          const long = notches <= 12 || i % 5 === 0;
          const line = {
            x1: Math.cos(a) * (long ? 68.5 : 71),
            y1: Math.sin(a) * (long ? 68.5 : 71) - 1,
            x2: Math.cos(a) * 77,
            y2: Math.sin(a) * 77 - 1,
            strokeWidth: long ? 4.4 : 3,
            strokeLinecap: "round" as const,
          };
          return (
            <g key={v}>
              <line {...line} className="stroke-(--body-dim)" />
              <line
                {...line}
                className="stroke-foreground transition-opacity duration-(--m-fast) motion-reduce:transition-none"
                opacity={v <= value ? 1 : 0}
              />
            </g>
          );
        })}
        <ellipse cy={13} rx={60} ry={58} fill="#000" opacity={0.2} />
        <g transform="translate(0 7)">
          <g ref={side}>
            <g mask={`url(#${id}-wheel)`}>
              <rect x="-70" y="-70" width="140" height="140" className="fill-(--wall)" />
            </g>
          </g>
        </g>
        <g transform="translate(0 -3)">
          <g ref={knob}>
            <g mask={`url(#${id}-wheel)`}>
              <rect x="-70" y="-70" width="140" height="140" className="fill-(--cap)" />
              <circle r={47.5} fill="none" className="stroke-(--dim)" strokeWidth={3} />
              <circle r={62.4} fill="none" className="stroke-(--rim)" strokeWidth={1.2} />
            </g>
            {/* The mark that points at the scale */}
            <path d="M-3.2 -60.5h6.4v11a3.2 3.2 0 0 1 -6.4 0z" className="fill-(--on)" />
          </g>
          {/* The hub, which stands still with the value on it */}
          <circle cy={2} r={34} className="fill-(--foot)" />
          <circle r={33} className="fill-card" />
          <path
            d="M-33 0a33 33 0 0 0 66 0a33 30.5 0 0 1 -66 0z"
            className="fill-foreground"
            opacity={0.12}
          />
        </g>
      </svg>
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 -mt-[4%] flex flex-col items-center justify-center leading-none text-card-foreground"
      >
        <span className="text-[1.55rem] font-extrabold tabular-nums">{value}</span>
        {unit && <span className="mt-0.5 text-[11px] font-bold text-muted-foreground">{unit}</span>}
      </span>
    </div>
  );
}
