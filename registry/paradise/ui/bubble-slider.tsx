"use client";
import { cn } from "cn";
import * as React from "react";
import { useFeel } from "@/registry/paradise/lib/click-sound";
import { useValue } from "@/registry/paradise/lib/drag";
import { cap, housing, paint, slot, TONE, type Tone } from "@/registry/paradise/lib/paint";
import { calm, SPRINGS, useSpring } from "@/registry/paradise/lib/spring";

const RIB = "h-4 w-[3px] rounded-full bg-(--wall) shadow-[1px_0_0_var(--rim)]";

/**
 * A slider with a loose cap: it leans against its way as a real one does on its pin, and the number hangs on it in a sign
 * that swings behind. The browser's own range field lies over it, so keys, touch and screen readers work as everywhere.
 */
export function BubbleSlider({
  label,
  value: given,
  defaultValue = 40,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  tone = "red",
  format = String,
  className,
  disabled,
}: {
  label: string;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  tone?: Tone;
  format?: (value: number) => string;
  className?: string;
  disabled?: boolean;
}) {
  const [value, set] = useValue(given, defaultValue, onValueChange);
  const share = (value - min) / (max - min);
  const rail = React.useRef<HTMLSpanElement>(null);
  const fill = React.useRef<HTMLSpanElement>(null);
  const knob = React.useRef<HTMLSpanElement>(null);
  const sign = React.useRef<HTMLSpanElement>(null);
  const [open, setOpen] = React.useState(false);
  const now = React.useRef({ lean: 0, in: 0 });
  const play = useFeel();
  const hold = () => {
    if (knob.current)
      knob.current.style.transform = `translate3d(0, ${(now.current.in * 4).toFixed(2)}px, 0) rotate(${now.current.lean.toFixed(2)}deg)`;
  };
  // The sign hangs on the knob and swings after it.
  const swing = useSpring(0, { stiffness: 190, damping: 13 }, (at) => {
    if (sign.current) sign.current.style.transform = `rotate(${(at * 26).toFixed(2)}deg)`;
  });
  const place = useSpring(share, SPRINGS.follow, (at, speed) => {
    if (rail.current) rail.current.style.transform = `translate3d(${(at * 100).toFixed(3)}%, 0, 0)`;
    if (fill.current)
      fill.current.style.transform = `translate3d(${((at - 1) * 100).toFixed(3)}%, 0, 0)`;
    now.current.lean = Math.max(-7, Math.min(7, speed * 2.6));
    hold();
    if (!calm()) swing.to(Math.max(-1, Math.min(1, -speed * 0.35)));
  });
  React.useEffect(() => place.to(share), [share, place]);
  const down = useSpring(0, SPRINGS.press, (at) => {
    now.current.in = at;
    hold();
  });
  return (
    <div
      data-slot="bubble-slider"
      data-feel=""
      className={cn(
        housing,
        "relative h-14 w-full touch-pan-y select-none has-disabled:opacity-50",
        className,
      )}
      onPointerDown={() => {
        if (disabled) return;
        setOpen(true);
        down.to(1, { set: SPRINGS.press });
        play("down", { loud: 0.7 });
      }}
      onPointerUp={() => {
        if (disabled) return;
        setOpen(false);
        down.to(0, { set: SPRINGS.pop });
        play("up", { loud: 0.7 });
      }}
      onPointerCancel={() => {
        setOpen(false);
        down.to(0, { set: SPRINGS.pop });
      }}
    >
      <input
        type="range"
        aria-label={label}
        aria-valuetext={format(value)}
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) => {
          const next = Number(e.target.value);
          if (set(next)) play("notch", { at: (next - min) / (max - min), loud: 0.8 });
        }}
        onFocus={(e) => setOpen(e.target.matches(":focus-visible"))}
        onBlur={() => setOpen(false)}
        className="peer absolute inset-0 z-10 m-0 size-full cursor-grab touch-pan-y opacity-0 active:cursor-grabbing disabled:cursor-not-allowed"
      />
      {/* The slot, and the paint on its floor as far as the knob has come. */}
      <span
        aria-hidden
        className={cn(
          slot,
          "absolute inset-x-0 top-1/2 h-4 -translate-y-1/2 overflow-hidden rounded-full",
        )}
      >
        <span className="absolute inset-y-[3px] right-[18px] left-[3px]">
          <span
            ref={fill}
            className={cn(
              TONE[tone],
              paint,
              "absolute inset-0 rounded-full bg-(--cap) shadow-[inset_0_-2px_0_var(--wall)]",
            )}
          />
        </span>
      </span>
      {/* As wide as the way of the knob, so a move in percent is exact at any size. */}
      <span
        aria-hidden
        className="pointer-events-none absolute -inset-x-3 inset-y-0 overflow-x-clip"
      >
        <span ref={rail} className="absolute inset-y-0 right-13 left-3">
          <span className="absolute top-1/2 left-0 -mt-[21px] block h-9.5 w-10">
            <span className="absolute inset-x-1 top-3 -bottom-[7px] rounded-[12px] shadow-[0_4px_8px_rgb(0_0_0/0.3)] dark:shadow-[0_4px_9px_rgb(0_0_0/0.7)]" />
            <span
              ref={knob}
              className={cn(
                TONE.cream,
                paint,
                cap,
                "absolute inset-0 flex origin-[50%_90%] items-center justify-center gap-[4px] rounded-[max(4px,min(var(--r-control)*1.1,13px))] [--depth:6px] will-change-transform",
              )}
            >
              <span className={RIB} />
              <span className={RIB} />
              <span className={RIB} />
            </span>
          </span>
          <span className="absolute -top-9 left-0 flex w-10 justify-center">
            <span
              className={cn(
                "origin-bottom transition-[scale,opacity] duration-(--m-fast) ease-(--ease) motion-reduce:transition-none",
                !open && "scale-60 opacity-0",
              )}
            >
              <span ref={sign} className="relative block origin-[50%_calc(100%+18px)]">
                <span className="block rounded-[max(3px,min(var(--r-control),8px))] bg-foreground px-2.5 py-1 text-sm leading-5 font-extrabold whitespace-nowrap text-background tabular-nums">
                  {format(value)}
                </span>
                <span className="absolute top-full left-1/2 -mt-[5px] size-2.5 -translate-x-1/2 rotate-45 rounded-[2px] bg-foreground" />
              </span>
            </span>
          </span>
        </span>
      </span>
      <span
        aria-hidden
        className="pointer-events-none absolute -inset-x-1 inset-y-1 rounded-2xl peer-focus-visible:outline-3 peer-focus-visible:outline-ring"
      />
    </div>
  );
}
