"use client";
import { cn } from "cn";
import * as React from "react";
import { useFeel } from "@/registry/paradise/lib/click-sound";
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
 * Lobby-art analog pressure gauge and valve meter with coloured safe/caution/danger bands,
 * a spring-damped needle, and optional direct drag + keyboard control.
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
  const lastInt = React.useRef(Math.round(clamped));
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
    if (Math.round(next) !== lastInt.current) {
      lastInt.current = Math.round(next);
      play("notch");
    }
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

  const status = ratio >= 0.85 ? "High" : ratio >= 0.6 ? "Warm" : "Safe";
  const statusBg = ratio >= 0.85 ? "bg-[#dc1920] text-white" : ratio >= 0.6 ? "bg-[#f5c400] text-[#15181e]" : "bg-[#1f7672] text-white";

  return (
    <div
      data-slot="pressure-gauge"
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
        play("down");
        fromPointer(e);
      }}
      onPointerMove={(e) => {
        if (!drag.current) return;
        fromPointer(e);
      }}
      onPointerUp={() => {
        if (!drag.current) return;
        drag.current = false;
        play("up");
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
        const next = e.key === "Home" ? min : e.key === "End" ? max : delta === undefined ? undefined : clamped + delta;
        if (next === undefined) return;
        e.preventDefault();
        commit(next);
      }}
      className={cn(
        "relative inline-flex size-48 flex-col items-center justify-center rounded-full outline-none select-none focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ring",
        interactive && !disabled && "cursor-pointer touch-none",
        disabled && "cursor-not-allowed opacity-50",
        className,
      )}
    >
      <svg viewBox="-100 -100 200 200" aria-hidden className="size-full overflow-visible">
        {/* Ground shadow + cast steel bezel */}
        <circle cy={6} r={94} fill="#2c1e52" opacity={0.22} />
        <circle r={93} fill="#7d7c91" />
        <circle cy={-3} r={90} fill="#b8bcc3" />
        <path d="M-74 -48A86 86 0 0 1 20 -84" fill="none" stroke="#dde0e4" strokeWidth={5} strokeLinecap="round" />
        {/* 4 bezel hex bolts */}
        {[45, 135, 225, 315].map((deg) => {
          const [bx, by] = polar(deg, 83);
          return (
            <g key={deg} transform={`translate(${bx.toFixed(1)} ${by.toFixed(1)})`}>
              <circle r={4.2} fill="#6d6a86" />
              <circle cy={-0.6} r={3.2} fill="#d5d8dc" />
            </g>
          );
        })}
        {/* Recessed cream dial face */}
        <circle r={75} fill="#2c1e52" opacity={0.14} />
        <circle cy={1} r={73} fill="#fbf6ec" />
        {/* Subtle cel rim shadow inside glass */}
        <path d="M-71 1a71 71 0 0 1 142 0a71 62 0 0 0-142 0z" fill="#e8e0d2" />
        {/* Coloured zone arcs: Safe (teal), Caution (yellow), Danger (red) */}
        <path d={arc(START, START + SWEEP * 0.6, 58)} fill="none" stroke="#1f7672" strokeWidth={8} strokeLinecap="round" />
        <path d={arc(START + SWEEP * 0.62, START + SWEEP * 0.84, 58)} fill="none" stroke="#f5c400" strokeWidth={8} strokeLinecap="round" />
        <path d={arc(START + SWEEP * 0.86, START + SWEEP, 58)} fill="none" stroke="#dc1920" strokeWidth={8} strokeLinecap="round" />
        {/* Graduation ticks */}
        {Array.from({ length: 13 }, (_, i) => {
          const deg = START + (i / 12) * SWEEP;
          const major = i % 3 === 0;
          const [x1, y1] = polar(deg, major ? 44 : 47);
          const [x2, y2] = polar(deg, 52);
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="#3a3452"
              strokeWidth={major ? 3.2 : 1.8}
              strokeLinecap="round"
            />
          );
        })}
        {/* Spring-damped gauge needle */}
        <g ref={needleRef}>
          <path d="M-4.5 14L-1.8 -54a1.8 1.8 0 0 1 3.6 0L4.5 14Z" fill="#2c1e52" opacity={0.18} transform="translate(2 3)" />
          <path d="M-4.2 14L-1.6 -54a1.6 1.6 0 0 1 3.2 0L4.2 14Z" fill="#dc1920" />
          <path d="M-1.2 -51L0.5 -51L1.4 10L-1.2 10Z" fill="#f27e82" opacity={0.6} />
        </g>
        {/* Center pivot cap */}
        <circle cy={2} r={12} fill="#2c1e52" opacity={0.22} />
        <circle r={11.5} fill="#22426f" />
        <circle cy={-1} r={7} fill="#9aa0a8" />
        <circle cx={-2} cy={-3} r={2} fill="#e5e7eb" />
      </svg>
      {/* Bottom numeric readout plate */}
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-[24px] flex flex-col items-center gap-0.5 leading-none"
      >
        <span className="rounded-[7px] bg-[#241d3d] px-2.5 py-1 text-xs font-extrabold text-[#fbf6ec] tabular-nums shadow-[inset_0_2px_0_#130e24]">
          {clamped.toFixed(step < 1 ? 1 : 0)} {unit}
        </span>
        <span className={cn("rounded-full px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider", statusBg)}>
          {status}
        </span>
      </div>
    </div>
  );
}
