"use client";
import { Switch } from "@base-ui/react/switch";
import { cn } from "cn";
import * as React from "react";
import { useFeel } from "@/registry/paradise/lib/click-sound";
import { useDrag, useValue } from "@/registry/paradise/lib/drag";
import {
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

/** It goes over its middle and falls to the other side: quick, and it stops with a small give. */
const TIP = { stiffness: 780, damping: 44 };
/** How far it tips to each side, and how much its two faces are bent towards each other, in degrees. */
const TILT = 15;
const BEND = 8;
/** A face that looks up gets the light, one that looks down lies in the shade. */
const shade = (deg: number) =>
  Math.max(0, Math.min(0.42, 0.2 - (deg / (TILT + BEND)) * 0.2)).toFixed(3);

/**
 * The mains switch of a machine: a rocker with two faces on one axle, in a frame. Press it, or rock it over with the finger.
 * The bar on the upper face is a lamp and shines when it is on.
 */
export function RockerSwitch({
  label,
  hint,
  checked: given,
  defaultChecked = false,
  onCheckedChange,
  tone = "ink",
  disabled = false,
  className,
}: {
  label: string;
  /** One line under the name, such as what it feeds. */
  hint?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  tone?: Tone;
  disabled?: boolean;
  className?: string;
}) {
  const id = React.useId();
  const [checked, set] = useValue(given, defaultChecked, onCheckedChange);
  const rocker = React.useRef<HTMLSpanElement>(null);
  const top = React.useRef<HTMLSpanElement>(null);
  const low = React.useRef<HTMLSpanElement>(null);
  const side = React.useRef<HTMLSpanElement>(null);
  const play = useFeel();
  const tip = useSpring(checked ? 1 : 0, TIP, (at) => {
    const deg = (at * 2 - 1) * TILT;
    if (rocker.current)
      rocker.current.style.transform = `perspective(280px) rotateX(${deg.toFixed(2)}deg)`;
    if (top.current) top.current.style.opacity = shade(deg - BEND);
    if (low.current) low.current.style.opacity = shade(deg + BEND);
    // The end that comes out shows its side.
    if (side.current)
      side.current.style.transform = `scaleY(${Math.max(0.12, 0.2 + at * 0.8).toFixed(3)})`;
  });
  React.useEffect(() => tip.to(checked ? 1 : 0, { set: TIP }), [checked, tip]);
  const flip = (to: boolean) => {
    if (set(to)) play(to ? "latch" : "release", { at: 0.25 });
    tip.to(to ? 1 : 0, { set: TIP });
  };
  const from = React.useRef(0);
  const drag = useDrag({
    disabled,
    start: () => {
      from.current = tip.target;
      // It gives a little under the finger before it goes over.
      tip.to(from.current ? 0.8 : 0.2, { set: { stiffness: 1200, damping: 60 } });
    },
    move: ({ dy, moved }) =>
      moved &&
      tip.to(Math.max(0, Math.min(1, from.current - dy / 46)), {
        set: { stiffness: 1200, damping: 60 },
      }),
    end: ({ moved }) => (moved ? flip(tip.target > 0.5) : tip.to(from.current, { set: TIP })),
  });
  return (
    <div
      data-slot="rocker-switch"
      data-feel=""
      className={cn(housing, "inline-flex items-center gap-3.5", className)}
    >
      <span
        className={cn(
          plate,
          "inline-flex rounded-[max(4px,min(var(--r-control),12px))] p-[7px] pb-[9px]",
        )}
      >
        <Switch.Root
          id={id}
          aria-labelledby={`${id}-l`}
          checked={checked}
          disabled={disabled}
          onCheckedChange={flip}
          {...drag}
          className={cn(
            ring,
            hand,
            slot,
            TONE[tone],
            paint,
            "relative inline-block h-[88px] w-[52px] cursor-pointer touch-pan-x rounded-[max(3px,min(var(--r-control)*0.7,8px))] data-disabled:cursor-not-allowed data-disabled:opacity-50",
          )}
        >
          <span
            ref={side}
            aria-hidden
            className="absolute inset-x-[4px] top-[74px] h-[11px] origin-top rounded-b-[4px] bg-(--foot)"
          />
          <span
            ref={rocker}
            aria-hidden
            className="absolute inset-x-[3px] top-[3px] block h-[74px] transform-3d will-change-transform"
          >
            <span
              className="absolute inset-x-0 top-0 flex h-1/2 origin-bottom items-center justify-center rounded-t-[4px] bg-(--cap) shadow-[inset_0_1px_0_var(--rim)]"
              style={{ transform: `rotateX(${-BEND}deg)` }}
            >
              <span
                className={cn(
                  "h-4 w-1 rounded-full transition-colors duration-(--m-fast) motion-reduce:transition-none",
                  checked ? "bg-[#7fe0a2] shadow-[0_0_7px_#4fc97b]" : "bg-(--foot)",
                )}
              />
              <span ref={top} className="absolute inset-0 rounded-[inherit] bg-black" />
            </span>
            <span
              className="absolute inset-x-0 bottom-0 flex h-1/2 origin-top items-center justify-center rounded-b-[4px] bg-(--cap) shadow-[inset_0_1px_0_var(--dim)]"
              style={{ transform: `rotateX(${BEND}deg)` }}
            >
              <span className="size-3 rounded-full border-[2.5px] border-(--on) opacity-60" />
              <span ref={low} className="absolute inset-0 rounded-[inherit] bg-black" />
            </span>
          </span>
        </Switch.Root>
      </span>
      <label
        id={`${id}-l`}
        htmlFor={id}
        className={cn(
          "flex cursor-pointer flex-col gap-0.5 py-2 select-none",
          disabled && "cursor-not-allowed opacity-50",
        )}
      >
        <span className="text-sm font-bold">{label}</span>
        {hint && <span className="text-xs text-foreground/75">{hint}</span>}
      </label>
    </div>
  );
}
