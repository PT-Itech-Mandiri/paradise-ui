"use client";
import { cn } from "cn";
import * as React from "react";
import { useFeel } from "@/registry/paradise/lib/click-sound";
import { useSpring } from "@/registry/paradise/lib/spring";

const SWEEP = 270;
const rad = (deg: number) => ((deg - 90) * Math.PI) / 180;
/** Turned from `a` to `b` the short way, in degrees. */
export const turned = (a: number, b: number) => ((b - a + 540) % 360) - 180;

type ValveTone = "red" | "navy" | "yellow" | "teal";
const VALVE: Record<ValveTone, { face: string; side: string; light: string; spoke: string; tick: string }> = {
  red: { face: "#dc1920", side: "#8e1635", light: "#f27e82", spoke: "#b91628", tick: "#dc1920" },
  navy: { face: "#2a4f84", side: "#1b2f57", light: "#779ed4", spoke: "#213e6d", tick: "#22426f" },
  yellow: { face: "#f5c400", side: "#a67d14", light: "#fde47a", spoke: "#d4a408", tick: "#9a3f06" },
  teal: { face: "#1f7672", side: "#184c56", light: "#6ccbc2", spoke: "#1a5e60", tick: "#1f6f6c" },
};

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
 * A lobby-art valve wheel dial with notches. It resists slightly before each notch and snaps cleanly into place.
 * The highlight stays fixed to the upper-left light while the handwheel spokes turn beneath it.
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
  const spring = useSpring(angle(value), { stiffness: 900, damping: 30 }, (at) => {
    for (const el of [knob.current, side.current]) if (el) el.style.transform = `rotate(${at.toFixed(2)}deg)`;
  });
  const drag = React.useRef<{ last: number; sum: number } | null>(null);
  React.useEffect(() => {
    if (!drag.current) spring.to(angle(value));
  });
  const set = (to: number) => {
    const next = Math.max(min, Math.min(max, Math.round((to - min) / step) * step + min));
    if (next === latest.current) return;
    latest.current = next;
    play("notch");
    setOwn(next);
    onValueChange?.(next);
  };
  const point = (e: React.PointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect();
    return (Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180) / Math.PI;
  };
  const end = () => {
    if (!drag.current) return;
    drag.current = null;
    spring.to(angle(latest.current));
  };
  const paint = VALVE[tone];
  const id = React.useId();

  return (
    <div
      data-slot="ratchet-dial"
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
        d.sum = Math.max(-SWEEP / 2 - one * 0.6, Math.min(SWEEP / 2 + one * 0.6, d.sum + turned(d.last, now)));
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
        const to = e.key === "Home" ? min : e.key === "End" ? max : by === undefined ? undefined : value + by;
        if (to === undefined || disabled) return;
        e.preventDefault();
        set(to);
      }}
      className={cn(
        "relative size-44 cursor-grab touch-none rounded-full outline-none select-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring active:cursor-grabbing aria-disabled:cursor-not-allowed aria-disabled:opacity-50",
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
              <rect key={deg} x={-5} y={-50} width={10} height={20} rx={3} fill="white" transform={`rotate(${deg})`} />
            ))}
          </mask>
        </defs>
        {/* Cast flange backing plate with tick scale */}
        <circle cy={5} r={93} fill="#2c1e52" opacity={0.2} />
        <circle r={92} fill="#878899" />
        <circle cy={-3} r={90} fill="#c8cbd0" />
        <circle cy={-1} r={82} fill="#ece6db" />
        {/* Recessed dial shadow well behind wheel cutouts */}
        <circle cy={1} r={54} fill="#dcd5c9" />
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
              <line {...line} stroke="#b6b0ae" />
              <line
                {...line}
                stroke={paint.tick}
                className="transition-opacity duration-100 motion-reduce:transition-none"
                opacity={v <= value ? 1 : 0}
              />
            </g>
          );
        })}
        {/* Cast valve handwheel: drop shadow, extruded side, painted top face */}
        <circle cx={2} cy={12} r={61} fill="#2c1e52" opacity={0.2} />
        <g transform="translate(0 7)">
          <g ref={side}>
            <g mask={`url(#${id}-wheel)`}>
              <rect x="-70" y="-70" width="140" height="140" fill={paint.side} />
            </g>
          </g>
        </g>
        <g transform="translate(0 -3)">
          <g ref={knob}>
            <g mask={`url(#${id}-wheel)`}>
              <rect x="-70" y="-70" width="140" height="140" fill={paint.face} />
              <circle r={47.5} fill="none" stroke={paint.spoke} strokeWidth={2.5} />
            </g>
            {/* Pointer notch on the handwheel rim */}
            <path d="M-4.5 -61h9a1.5 1.5 0 0 1 1.5 1.5v11.5a6 6 0 0 1-12 0v-11.5a1.5 1.5 0 0 1 1.5-1.5z" fill="#fbf6ec" />
            <circle cy={-55.5} r={2.2} fill={paint.side} />
          </g>
          {/* Fixed upper-left rim highlight (lamp stays still while wheel turns) */}
          <path d="M-48 -24A54 54 0 0 1 -22 -49.5" fill="none" stroke={paint.light} strokeWidth={4.5} strokeLinecap="round" />
          <circle cx={-13.5} cy={-52.5} r={2.4} fill={paint.light} />
          {/* Bolted center hub readout */}
          <circle r={34} fill={paint.side} />
          <circle cy={-1.5} r={31.5} fill="#fbf6ec" />
          <path d="M-31.5 -1.5a31.5 31.5 0 0 0 63 0a31.5 28.5 0 0 1-63 0z" fill="#dfd5cb" />
          {/* 4 tiny hub rivets */}
          {[45, 135, 225, 315].map((deg) => {
            const r = (deg * Math.PI) / 180;
            return <circle key={deg} cx={Math.cos(r) * 25.5} cy={Math.sin(r) * 25.5 - 1.5} r={2} fill="#b6b0ae" />;
          })}
        </g>
      </svg>
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 -mt-[4%] flex flex-col items-center justify-center leading-none text-[#15181e]"
      >
        <span className="text-[1.55rem] font-extrabold tabular-nums">{value}</span>
        {unit && <span className="mt-0.5 text-[11px] font-bold text-[#5b5968]">{unit}</span>}
      </span>
    </div>
  );
}
