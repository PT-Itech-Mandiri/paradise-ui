"use client";
import { cn } from "cn";
import * as React from "react";
import { useFeel } from "@/registry/paradise/lib/click-sound";
import { hand, housing, paint, slot, TONE, type Tone } from "@/registry/paradise/lib/paint";
import { SPRINGS, useSpring } from "@/registry/paradise/lib/spring";
import { DrawnTick } from "@/registry/paradise/ui/drawn-tick";

/** A key in a socket. It goes in when it is chosen and stays in, and the tick is drawn on it. The box itself is the browser's. */
export function PressCheckbox({
  label,
  tone = "teal",
  className,
  checked: given,
  defaultChecked = false,
  onCheckedChange,
  disabled,
  ...props
}: Omit<React.ComponentProps<"input">, "type" | "onChange"> & {
  label: string;
  tone?: Tone;
  onCheckedChange?: (checked: boolean) => void;
}) {
  const [own, setOwn] = React.useState(defaultChecked);
  const checked = given ?? own;
  const key = React.useRef<HTMLSpanElement>(null);
  const play = useFeel();
  const rest = checked ? 0.6 : 0;
  const spring = useSpring(rest, SPRINGS.pop, (at) => {
    if (key.current) key.current.style.transform = `translate3d(0, ${(at * 6).toFixed(2)}px, 0)`;
  });
  React.useEffect(() => spring.to(rest, { set: SPRINGS.pop }), [rest, spring]);
  const down = () => !disabled && spring.to(1, { set: SPRINGS.press });
  const up = () => spring.to(rest, { set: SPRINGS.pop });
  // The painted top lies over the plain one and only fades in, so nothing is painted again on the way.
  const top =
    "absolute inset-0 rounded-[inherit] bg-(--cap) shadow-[inset_0_1px_0_var(--rim),0_7px_0_var(--wall)]";
  return (
    <label
      data-slot="press-checkbox"
      data-feel=""
      onPointerDown={down}
      onPointerUp={up}
      onPointerLeave={up}
      onPointerCancel={up}
      className={cn(
        housing,
        hand,
        "group/key inline-flex min-h-11 cursor-pointer items-center gap-3 font-semibold has-disabled:cursor-not-allowed has-disabled:opacity-50",
        className,
      )}
    >
      <input
        type="checkbox"
        className="peer sr-only"
        checked={checked}
        disabled={disabled}
        onKeyDown={(e) => e.key === " " && !e.repeat && down()}
        onKeyUp={up}
        onChange={(e) => {
          play(e.target.checked ? "key" : "release", { at: e.target.checked ? 0.5 : 0.7 });
          setOwn(e.target.checked);
          onCheckedChange?.(e.target.checked);
        }}
        {...props}
      />
      <span
        aria-hidden
        className={cn(
          slot,
          "relative h-9 w-8.5 shrink-0 rounded-[max(4px,min(var(--r-control),10px))] peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-ring",
        )}
      >
        {/* What goes below the edge of the socket is out of sight. */}
        <span className="absolute inset-x-[3px] top-[2px] bottom-[3px] overflow-hidden rounded-[max(2px,min(var(--r-control)-2px,8px))]">
          <span
            ref={key}
            className="absolute inset-x-0 top-0 h-[25px] rounded-[inherit] will-change-transform"
          >
            <span className={cn(TONE.cream, paint, top)} />
            <span
              className={cn(
                TONE[tone],
                paint,
                top,
                "flex items-center justify-center text-(--on) transition-opacity duration-(--m-fast) motion-reduce:transition-none",
                !checked && "opacity-0",
              )}
            >
              <DrawnTick on={checked} className="size-5" />
            </span>
          </span>
        </span>
      </span>
      {label}
    </label>
  );
}
