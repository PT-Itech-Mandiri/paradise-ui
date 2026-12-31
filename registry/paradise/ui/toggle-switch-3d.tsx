"use client";
import { Switch } from "@base-ui/react/switch";
import { cn } from "cn";
import * as React from "react";
import { useFeel } from "@/registry/paradise/lib/click-sound";
import { useDrag, useValue } from "@/registry/paradise/lib/drag";
import { cap, hand, housing, paint, ring, slot, TONE } from "@/registry/paradise/lib/paint";
import { SPRINGS, useSpring } from "@/registry/paradise/lib/spring";

const RIB = "h-4 w-[3px] rounded-full bg-(--wall) shadow-[1px_0_0_var(--rim)]";

type SwitchTone = "teal" | "red" | "navy" | "yellow";
/** How far the cap goes. */
const WAY = 36;

/**
 * A slide switch: a ribbed cap in a deep slot. Tap it or push it over with the finger. The painted floor of the slot comes
 * into sight behind the cap, and it is on once the cap is past the middle.
 */
export function ToggleSwitch3D({
  label,
  checked: given,
  defaultChecked = false,
  onCheckedChange,
  tone = "teal",
  disabled = false,
  className,
}: {
  label?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  tone?: SwitchTone;
  disabled?: boolean;
  className?: string;
}) {
  const id = React.useId();
  const [checked, set] = useValue(given, defaultChecked, onCheckedChange);
  const thumb = React.useRef<HTMLSpanElement>(null);
  const floor = React.useRef<HTMLSpanElement>(null);
  const play = useFeel();
  const slide = useSpring(checked ? 1 : 0, SPRINGS.pop, (at, speed) => {
    // Pushed by its speed it leans on its front edge a little, as a loose cap does.
    const lean = Math.max(-1, Math.min(1, speed * 0.05)) * 2.4;
    if (thumb.current)
      thumb.current.style.transform = `translate3d(${(at * WAY).toFixed(2)}px, 0, 0) rotate(${lean.toFixed(2)}deg)`;
    if (floor.current)
      floor.current.style.transform = `translate3d(${((at - 1) * 58).toFixed(2)}px, 0, 0)`;
  });
  React.useEffect(() => slide.to(checked ? 1 : 0, { set: SPRINGS.pop }), [checked, slide]);
  const flip = (to: boolean) => {
    if (set(to)) play(to ? "latch" : "release");
    slide.to(to ? 1 : 0, { set: SPRINGS.pop });
  };
  const from = React.useRef(0);
  const drag = useDrag({
    disabled,
    start: () => {
      from.current = checked ? 1 : 0;
    },
    move: ({ dx, moved }) => {
      if (moved)
        slide.to(Math.max(-0.06, Math.min(1.06, from.current + dx / WAY)), { set: SPRINGS.press });
    },
    end: ({ moved, vx }) => moved && flip(slide.target + vx * 0.0012 > 0.5),
  });
  return (
    <div
      data-slot="toggle-switch-3d"
      data-feel=""
      className={cn(housing, "inline-flex items-center gap-3 select-none", className)}
    >
      <Switch.Root
        id={id}
        aria-label={label ? undefined : "Toggle"}
        aria-labelledby={label ? `${id}-l` : undefined}
        checked={checked}
        disabled={disabled}
        onCheckedChange={flip}
        {...drag}
        className={cn(
          ring,
          hand,
          slot,
          "relative inline-flex h-11 w-20 shrink-0 cursor-pointer touch-pan-y items-center overflow-hidden rounded-[max(4px,min(var(--r-control)*1.2,15px))] focus-visible:outline-2 data-disabled:cursor-not-allowed data-disabled:opacity-50",
        )}
      >
        <span
          aria-hidden
          className={cn(TONE[tone], paint, "absolute inset-0 overflow-hidden rounded-[inherit]")}
        >
          <span
            ref={floor}
            className="absolute inset-y-0 left-0 w-[58px] bg-(--cap) shadow-[inset_0_3px_3px_rgb(0_0_0/0.35)]"
          />
        </span>
        {/* 1 and 0, cut into the floor. */}
        <span
          aria-hidden
          className={cn(TONE[tone], "absolute left-[18px] h-3 w-[3px] rounded-full bg-(--on)")}
        />
        <span
          aria-hidden
          className="absolute right-[13px] size-3 rounded-full border-[2.5px] border-(--on-slot) opacity-75"
        />
        <span
          ref={thumb}
          aria-hidden
          className={cn(
            TONE.cream,
            paint,
            cap,
            "absolute top-[3px] left-[3px] flex h-[33px] w-[38px] items-center justify-center gap-[4px] rounded-[max(3px,min(var(--r-control),11px))] [--depth:4px] will-change-transform",
          )}
        >
          <span className={RIB} />
          <span className={RIB} />
          <span className={RIB} />
        </span>
      </Switch.Root>
      {label && (
        <label
          id={`${id}-l`}
          htmlFor={id}
          className={cn(
            "cursor-pointer py-3 text-sm font-bold text-foreground",
            disabled && "cursor-not-allowed opacity-50",
          )}
        >
          {label}
        </label>
      )}
    </div>
  );
}
