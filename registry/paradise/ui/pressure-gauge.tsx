"use client";
import { cn } from "cn";
import * as React from "react";
import { useFeel } from "@/registry/paradise/lib/click-sound";
import { housing, ring, slot } from "@/registry/paradise/lib/paint";
import { SPRINGS, useSpring } from "@/registry/paradise/lib/spring";

const START = -135;
const SWEEP = 270;
const polar = (deg: number, r: number) => {
  const rad = ((deg - 90) * Math.PI) / 180;
  return [Math.cos(rad) * r, Math.sin(rad) * r] as const;
};
const arc = (from: number, to: number, r: number) => {
  const [x1, y1] = polar(from, r);
  const [x2, y2] = polar(to, r);
  const large = to - from > 180 ? 1 : 0;
  return `M${x1.toFixed(2)} ${y1.toFixed(2)}A${r} ${r} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
};

/**
 * A round gauge with a needle on a spring: it swings past the value and settles, as a real one does when the line opens.
 * Drag it or use the keys, or set `interactive` to false and it only shows.
 */
export function PressureGauge({
  label,
  value: given,
  defaultValue = 6.5,
  onValueChange,
  min = 0,
  max = 12,
  step = 0.5,
  unit = "bar",
  interactive = true,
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
  interactive?: boolean;
  className?: string;
  disabled?: boolean;
}) {
  const [own, setOwn] = React.useState(defaultValue);
  const value = given ?? own;
  const clamped = Math.max(min, Math.min(max, value));
  const ratio = (clamped - min) / (max - min || 1);
  const needleRef = React.useRef<SVGGElement>(null);
  const drag = React.useRef(false);
  const last = React.useRef(clamped);
  React.useLayoutEffect(() => {
    last.current = clamped;
  });
  const play = useFeel();

  const angle = (r: number) => START + r * SWEEP;
  const needle = useSpring(angle(ratio), SPRINGS.pop, (deg) => {
    if (needleRef.current) needleRef.current.style.transform = `rotate(${deg.toFixed(2)}deg)`;
  });

  React.useEffect(() => {
    needle.to(angle(ratio), { set: SPRINGS.pop });
  }, [ratio, needle]);

  const commit = (raw: number) => {
    const snapped = Math.round((raw - min) / step) * step + min;
    const next = Number(Math.max(min, Math.min(max, snapped)).toFixed(4));
    if (next === last.current) return;
    last.current = next;
    play("notch", { at: (next - min) / (max - min || 1), loud: 0.8 });
    setOwn(next);
    onValueChange?.(next);
  };

  const fromPointer = (e: React.PointerEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    let deg = (Math.atan2(y, x) * 180) / Math.PI + 90;
    if (deg > 180) deg -= 360;
    const clampedDeg = Math.max(START, Math.min(START + SWEEP, deg));
    const nextRatio = (clampedDeg - START) / SWEEP;
    commit(min + nextRatio * (max - min));
  };

  const status = ratio >= 0.85 ? "High" : ratio >= 0.6 ? "Watch" : "Safe";

  return (
    <div
      data-slot="pressure-gauge"
      data-feel=""
      role={interactive ? "slider" : "meter"}
      tabIndex={interactive && !disabled ? 0 : undefined}
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={clamped}
      aria-valuetext={`${clamped} ${unit}, ${status}`}
      aria-disabled={disabled || undefined}
      onPointerDown={(e) => {
        if (!interactive || disabled || e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = true;
        fromPointer(e);
      }}
      onPointerMove={(e) => {
        if (!drag.current) return;
        fromPointer(e);
      }}
      onPointerUp={() => {
        if (!drag.current) return;
        drag.current = false;
      }}
      onPointerCancel={() => {
        drag.current = false;
      }}
      onKeyDown={(e) => {
        if (!interactive || disabled) return;
        const delta = {
          ArrowUp: step,
          ArrowRight: step,
          ArrowDown: -step,
          ArrowLeft: -step,
          PageUp: step * 4,
          PageDown: -step * 4,
        }[e.key];
        const next =
          e.key === "Home"
            ? min
            : e.key === "End"
              ? max
              : delta === undefined
                ? undefined
                : clamped + delta;
        if (next === undefined) return;
        e.preventDefault();
        commit(next);
      }}
      className={cn(
        housing,
        ring,
        "relative inline-flex size-48 flex-col items-center justify-center rounded-full select-none",
        interactive && !disabled && "cursor-pointer touch-none",
        disabled && "cursor-not-allowed opacity-50",
        className,
      )}
    >
      <svg viewBox="-100 -100 200 200" aria-hidden className="size-full overflow-visible">
        <circle cy={6} r={92} fill="#000" opacity={0.16} />
        <circle cy={2} r={93} className="fill-(--body-dim)" />
        <circle cy={-1} r={92} className="fill-(--body)" />
        {[45, 135, 225, 315].map((deg) => {
          const [x, y] = polar(deg, 84);
          return (
            <g
              key={deg}
              transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}
              className="stroke-(--body-dim) fill-(--tray)"
            >
              <circle r={3.8} strokeWidth={1} />
              <path d="M-2 2L2 -2" className="stroke-(--line)" strokeWidth={1.3} />
            </g>
          );
        })}
        {/* The face lies in the housing, so its upper edge is in the shade. */}
        <circle r={75.5} className="fill-(--body-dim)" />
        <circle r={74} className="fill-card" />
        <path
          d="M-74 0a74 74 0 0 1 148 0a74 69 0 0 0 -148 0z"
          className="fill-foreground"
          opacity={0.13}
        />
        {/* Three bands */}
        <path
          d={arc(START, START + SWEEP * 0.59, 65)}
          fill="none"
          className="stroke-success"
          strokeWidth={4}
        />
        <path
          d={arc(START + SWEEP * 0.6, START + SWEEP * 0.84, 65)}
          fill="none"
          stroke="#e0ab00"
          strokeWidth={4}
        />
        <path
          d={arc(START + SWEEP * 0.85, START + SWEEP, 65)}
          fill="none"
          className="stroke-destructive"
          strokeWidth={4}
        />
        {Array.from({ length: 25 }, (_, i) => {
          const deg = START + (i / 24) * SWEEP;
          const major = i % 4 === 0;
          const [x1, y1] = polar(deg, major ? 53 : 57);
          const [x2, y2] = polar(deg, 62);
          const [tx, ty] = polar(deg, 43);
          const n = min + ((max - min) * i) / 24;
          return (
            // oxlint-disable-next-line react/no-array-index-key
            <g key={i}>
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                className="stroke-card-foreground"
                strokeWidth={major ? 2 : 1}
              />
              {major && (
                <text
                  x={tx}
                  y={ty + 3.6}
                  textAnchor="middle"
                  className="fill-card-foreground text-[10.5px] font-bold tabular-nums"
                >
                  {Number(n.toFixed(1))}
                </text>
              )}
            </g>
          );
        })}
        <g ref={needleRef}>
          <path
            d="M-2.4 17L-0.9 -58h1.8L2.4 17Z"
            fill="#000"
            opacity={0.16}
            transform="translate(1.5 3)"
          />
          <path d="M-2.6 17L-0.9 -58h1.8L2.6 17Z" className="fill-destructive" />
          <rect x={-4} y={9} width={8} height={11} rx={2} className="fill-destructive" />
        </g>
        <circle cy={1.5} r={8} className="fill-(--foot)" opacity={0.35} />
        <circle r={7.5} className="fill-foreground" />
        <circle r={2} className="fill-card" />
      </svg>
      <span
        aria-hidden
        className={cn(
          slot,
          "pointer-events-none absolute bottom-[16%] rounded-[4px] px-2 py-1 text-xs leading-none font-extrabold text-(--on-slot) tabular-nums",
        )}
      >
        {clamped.toFixed(step < 1 ? 1 : 0)} {unit}
      </span>
    </div>
  );
}
