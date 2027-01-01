"use client";
import { cn } from "cn";
import * as React from "react";
import { useFeel } from "@/registry/paradise/lib/click-sound";
import { byKey, useDrag, useValue } from "@/registry/paradise/lib/drag";
import {
  ground,
  hand,
  housing,
  paint,
  plate,
  ring,
  slot,
  TONE,
  type Tone,
} from "@/registry/paradise/lib/paint";
import { useSpring } from "@/registry/paradise/lib/spring";

const RIB = "h-[2.5px] w-7 rounded-full bg-(--wall) shadow-[0_1px_0_var(--rim)]";

const FALL = { stiffness: 520, damping: 25 };
/** Half the way of the grip, and of the arm where it comes out of the slot: it turns on an axle below the plate. */
const REACH = 66;
const ROOT = 40;

/**
 * A lever in a gate, for a few steps that go up: speed, priority, how much of something. The arm turns on an axle under the
 * plate, so the grip goes further than the arm and stands nearest in the middle. It falls into the notch it is nearest to.
 */
export function ThrottleLever<Value extends string>({
  label,
  options,
  value: given,
  defaultValue,
  onValueChange,
  tone = "red",
  disabled = false,
  className,
}: {
  label: string;
  /** From the lowest to the highest. */
  options: readonly { value: Value; label: string }[];
  value?: Value;
  defaultValue?: Value;
  onValueChange?: (value: Value) => void;
  tone?: Tone;
  disabled?: boolean;
  className?: string;
}) {
  const [value, set, now] = useValue(
    given,
    defaultValue ?? (options[0]?.value as Value),
    onValueChange,
  );
  const last = options.length - 1;
  const at = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );
  /** 0 at the bottom, 1 at the top. */
  const share = last ? at / last : 0;
  const grip = React.useRef<HTMLSpanElement>(null);
  const arm = React.useRef<HTMLSpanElement>(null);
  const shadow = React.useRef<HTMLSpanElement>(null);
  const play = useFeel();
  const lever = useSpring(share, FALL, (x) => {
    // From -1 to 1, and what an arm on an axle makes of it: least lift at the ends.
    const t = x * 2 - 1;
    const lift = Math.sqrt(Math.max(0, 1 - (t * 0.72) ** 2));
    const [far, near] = [-t * REACH, -t * ROOT];
    if (grip.current)
      grip.current.style.transform = `translate3d(0, ${(far - lift * 5).toFixed(2)}px, 0) scale(${(0.95 + lift * 0.05).toFixed(4)})`;
    if (shadow.current)
      shadow.current.style.transform = `translate3d(0, ${(far + lift * 7).toFixed(2)}px, 0)`;
    if (arm.current)
      arm.current.style.transform = `translate3d(0, ${near.toFixed(2)}px, 0) scaleY(${((far - lift * 5 - near) / 40).toFixed(4)})`;
  });
  React.useEffect(() => lever.to(share, { set: FALL }), [share, lever]);
  const go = (i: number) => {
    const o = options[Math.max(0, Math.min(last, i))];
    if (!o || !set(o.value)) return;
    const n = options.indexOf(o);
    play(n === 0 || n === last ? "lever" : "latch", { at: last ? n / last : 0.5 });
  };
  const index = () =>
    Math.max(
      0,
      options.findIndex((o) => o.value === now.current),
    );
  const from = React.useRef(0);
  const drag = useDrag({
    disabled,
    start: (d, e) => {
      // Taken by the grip it follows from there. Touched anywhere else on the plate it comes over.
      const half = (e.currentTarget as HTMLElement).clientHeight / 2;
      const touched = Math.max(0, Math.min(1, 0.5 - d.y / (REACH * 2)));
      from.current = Math.abs(touched - lever.at) < 26 / half ? lever.at : touched;
      if (from.current === touched) go(Math.round(touched * last));
    },
    move: ({ dy }) => {
      const raw = Math.max(0, Math.min(1, from.current - dy / (REACH * 2)));
      const n = Math.round(raw * last);
      go(n);
      // The notch holds it: it follows the finger only a third of the way until it jumps to the next.
      lever.to(n / last + (raw - n / last) * 0.45, { set: { stiffness: 1300, damping: 50 } });
    },
    end: ({ vy, moved }) => {
      if (moved && Math.abs(vy) > 900) go(vy < 0 ? last : 0);
      lever.to(last ? index() / last : 0, { set: FALL });
    },
  });
  return (
    <div
      data-slot="throttle-lever"
      data-feel=""
      className={cn(housing, "inline-flex flex-col gap-2.5", disabled && "opacity-50", className)}
    >
      <span aria-hidden className="text-sm font-bold">
        {label}
      </span>
      <div
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label={label}
        aria-orientation="vertical"
        aria-valuemin={0}
        aria-valuemax={last}
        aria-valuenow={at}
        aria-valuetext={options[at]?.label}
        aria-disabled={disabled || undefined}
        {...drag}
        onKeyDown={(e) => {
          const to = byKey(e.key, at, { min: 0, max: last, step: 1, page: last });
          if (to === undefined || disabled) return;
          e.preventDefault();
          go(to);
        }}
        className={cn(
          plate,
          ring,
          hand,
          "relative h-[212px] w-40 cursor-grab touch-none rounded-[max(4px,min(var(--r-control)*1.2,14px))] active:cursor-grabbing aria-disabled:cursor-not-allowed",
        )}
      >
        {/* The gate, with a tooth for every step */}
        <span
          aria-hidden
          className={cn(slot, "absolute top-[30px] bottom-[30px] left-[35px] w-3.5 rounded-full")}
        />
        {options.map((o, i) => {
          const y = last ? (1 - (i / last) * 2) * REACH : 0;
          return (
            <span
              key={o.value}
              aria-hidden
              className="absolute top-1/2 left-[74px] flex -translate-y-1/2 items-center gap-2"
              style={{ marginTop: y }}
            >
              <span
                className={cn(
                  "h-[3px] w-3 rounded-full transition-colors duration-(--m-fast)",
                  i === at ? "bg-foreground" : "bg-(--line)",
                )}
              />
              <span
                className={cn(
                  "text-xs leading-none whitespace-nowrap transition-colors duration-(--m-fast)",
                  i === at ? "font-extrabold text-foreground" : "font-semibold text-foreground/75",
                )}
              >
                {o.label}
              </span>
            </span>
          );
        })}
        <span aria-hidden className="pointer-events-none absolute top-1/2 left-[42px]">
          <span
            ref={arm}
            className="absolute left-[-5px] h-10 w-2.5 origin-top bg-[#6d7078] shadow-[inset_3px_0_0_#7d818a,inset_-2px_0_0_#565960] will-change-transform"
          />
          <span
            ref={shadow}
            className={cn("absolute -top-[14px] -left-[24px] h-7 w-12 rounded-[10px]", ground)}
          />
          <span
            ref={grip}
            className={cn(
              TONE[tone],
              paint,
              "absolute -top-[17px] -left-[27px] block h-[34px] w-[54px] will-change-transform",
            )}
          >
            <span className="absolute inset-x-0 top-[9px] -bottom-[7px] rounded-[max(5px,min(var(--r-control),12px))] bg-(--wall) shadow-[inset_0_-2px_0_var(--foot)]" />
            <span className="absolute inset-0 flex flex-col items-center justify-center gap-[4px] rounded-[max(5px,min(var(--r-control),12px))] bg-(--cap) shadow-[inset_0_1px_0_var(--rim),inset_0_-1px_0_var(--dim)]">
              <span className={RIB} />
              <span className={RIB} />
              <span className={RIB} />
            </span>
          </span>
        </span>
      </div>
    </div>
  );
}
