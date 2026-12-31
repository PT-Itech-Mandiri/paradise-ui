"use client";
import { cn } from "cn";
import * as React from "react";
import { useFeel } from "@/registry/paradise/lib/click-sound";
import { calm, SPRINGS, useSpring } from "@/registry/paradise/lib/spring";

/**
 * A slider whose knob is squeezed by its own speed, with the number in a sign that swings behind it. The browser's own
 * range field lies over it, so keys, touch and screen readers work as everywhere.
 */
export function BubbleSlider({
  label,
  value: given,
  defaultValue = 40,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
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
  format?: (value: number) => string;
  className?: string;
  disabled?: boolean;
}) {
  const [own, setOwn] = React.useState(defaultValue);
  const value = given ?? own;
  const share = (value - min) / (max - min);
  const rail = React.useRef<HTMLSpanElement>(null);
  const fill = React.useRef<HTMLSpanElement>(null);
  const knob = React.useRef<HTMLSpanElement>(null);
  const sign = React.useRef<HTMLSpanElement>(null);
  const [open, setOpen] = React.useState(false);
  const play = useFeel();
  // The sign hangs on the knob and swings after it.
  const swing = useSpring(0, { stiffness: 190, damping: 13 }, (at) => {
    if (sign.current) sign.current.style.transform = `rotate(${(at * 26).toFixed(2)}deg)`;
  });
  const place = useSpring(share, SPRINGS.follow, (at, speed) => {
    if (rail.current) rail.current.style.transform = `translate3d(${(at * 100).toFixed(3)}%, 0, 0)`;
    if (fill.current) fill.current.style.transform = `translate3d(${((at - 1) * 100).toFixed(3)}%, 0, 0)`;
    const squash = Math.min(Math.abs(speed) * 0.085, 0.26);
    if (knob.current) knob.current.style.transform = `scale(${(1 + squash).toFixed(4)}, ${(1 - squash * 0.75).toFixed(4)})`;
    if (!calm()) swing.to(Math.max(-1, Math.min(1, -speed * 0.35)));
  });
  React.useEffect(() => place.to(share), [share, place]);
  const down = useSpring(0, SPRINGS.press, (at) => {
    const cap = knob.current?.firstElementChild as HTMLElement | null;
    if (cap) cap.style.transform = `translate3d(0, ${(at * 4).toFixed(2)}px, 0)`;
  });
  return (
    <div
      data-slot="bubble-slider"
      className={cn("relative h-14 w-full touch-pan-y select-none has-disabled:opacity-50", className)}
      onPointerDown={() => (setOpen(true), down.to(1, { set: SPRINGS.press }), play("down"))}
      onPointerUp={() => (setOpen(false), down.to(0, { set: SPRINGS.pop }), play("up"))}
      onPointerCancel={() => (setOpen(false), down.to(0))}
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
          play("notch");
          setOwn(next);
          onValueChange?.(next);
        }}
        onFocus={(e) => setOpen(e.target.matches(":focus-visible"))}
        onBlur={() => setOpen(false)}
        className="peer absolute inset-0 z-10 m-0 size-full cursor-grab touch-pan-y opacity-0 active:cursor-grabbing"
      />
      {/* The groove */}
      <span aria-hidden className="absolute inset-x-0 top-1/2 h-4 -translate-y-1/2 overflow-hidden rounded-full bg-[#3a3452] shadow-[inset_0_3px_0_#241d3d] dark:bg-[#0c0a16] dark:shadow-[inset_0_3px_0_#000,inset_0_0_0_1px_#5b5574]">
        <span className="absolute inset-y-[3px] right-[18px] left-[3px]">
          <span ref={fill} className="absolute inset-0 rounded-full bg-[#dc1920] shadow-[inset_0_-3px_0_#b41832]">
            <span className="absolute inset-x-2 top-[2px] h-[2px] rounded-full bg-[#ee7478]" />
          </span>
        </span>
      </span>
      {/* As wide as the way of the knob, so a move in percent is exact at any size. */}
      <span ref={rail} aria-hidden className="pointer-events-none absolute inset-y-0 right-10 left-0">
        <span ref={knob} className="absolute top-1/2 left-0 -mt-[22px] block h-11 w-10">
          <span className="absolute inset-0 block rounded-[14px] will-change-transform">
            <span className="absolute inset-x-0 top-0 h-10 rounded-[14px] bg-[#f6ecd9] shadow-[inset_0_-3px_0_#dccdb9,0_6px_0_#a698a0,0_9px_0_#2c1e5238]">
              <span className="absolute top-[5px] left-[8px] h-[3px] w-[13px] rounded-full bg-white" />
              <span className="absolute inset-x-[13px] top-[14px] flex h-3.5 justify-between *:w-[3px] *:rounded-full *:bg-[#a698a0]">
                <span />
                <span />
                <span />
              </span>
            </span>
          </span>
        </span>
        <span className="absolute -top-9 left-0 flex w-10 justify-center">
          <span
            className={cn(
              "origin-bottom transition-[scale,opacity] duration-160 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
              !open && "scale-60 opacity-0",
            )}
          >
            <span ref={sign} className="relative block origin-[50%_calc(100%+18px)]">
              <span className="block rounded-[9px] bg-[#22426f] px-2.5 py-1 text-sm leading-5 font-extrabold whitespace-nowrap text-white tabular-nums shadow-[inset_0_-2px_0_#1b335e]">{format(value)}</span>
              <span className="absolute top-full left-1/2 -mt-[5px] size-2.5 -translate-x-1/2 rotate-45 rounded-[2px] bg-[#1b335e]" />
            </span>
          </span>
        </span>
      </span>
      <span aria-hidden className="pointer-events-none absolute -inset-x-1 inset-y-1 rounded-2xl peer-focus-visible:outline-3 peer-focus-visible:outline-ring" />
    </div>
  );
}
