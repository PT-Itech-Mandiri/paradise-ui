"use client";
import { cn } from "cn";
import * as React from "react";
import { useFeel } from "@/registry/paradise/lib/click-sound";
import { SPRINGS, useSpring } from "@/registry/paradise/lib/spring";
import { DrawnTick } from "@/registry/paradise/ui/drawn-tick";

/** A key in a socket. It goes in when it is chosen and stays in, and the tick is drawn on it. The box itself is the browser's. */
export function PressCheckbox({
  label,
  className,
  checked: given,
  defaultChecked = false,
  onCheckedChange,
  disabled,
  ...props
}: Omit<React.ComponentProps<"input">, "type" | "onChange"> & { label: string; onCheckedChange?: (checked: boolean) => void }) {
  const [own, setOwn] = React.useState(defaultChecked);
  const checked = given ?? own;
  const cap = React.useRef<HTMLSpanElement>(null);
  const play = useFeel();
  const spring = useSpring(checked ? 0.62 : 0, SPRINGS.pop, (at) => {
    if (cap.current) cap.current.style.transform = `translate3d(0, ${(at * 6).toFixed(2)}px, 0)`;
  });
  const rest = checked ? 0.62 : 0;
  React.useEffect(() => spring.to(rest, { set: SPRINGS.pop }), [rest, spring]);
  const down = () => !disabled && spring.to(1, { set: SPRINGS.press });
  return (
    <label
      data-slot="press-checkbox"
      onPointerDown={down}
      onPointerUp={() => spring.to(rest, { set: SPRINGS.pop })}
      onPointerLeave={() => spring.to(rest, { set: SPRINGS.pop })}
      className={cn(
        "group/key inline-flex min-h-11 cursor-pointer touch-manipulation items-center gap-3 font-semibold select-none [-webkit-tap-highlight-color:transparent] has-disabled:cursor-not-allowed has-disabled:opacity-50",
        className,
      )}
    >
      <input
        type="checkbox"
        className="peer sr-only"
        checked={checked}
        disabled={disabled}
        onKeyDown={(e) => e.key === " " && !e.repeat && down()}
        onChange={(e) => {
          play(e.target.checked ? "down" : "up");
          setOwn(e.target.checked);
          onCheckedChange?.(e.target.checked);
        }}
        {...props}
      />
      <span
        aria-hidden
        className="relative h-9 w-8 shrink-0 rounded-[10px] bg-[#3a3452] p-[3px] pb-[8px] shadow-[inset_0_3px_0_#241d3d] peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-ring dark:bg-[#0c0a16] dark:shadow-[inset_0_3px_0_#000,0_0_0_1px_#5b5574]"
      >
        <span className="absolute inset-0 overflow-hidden rounded-[10px]">
          <span
            ref={cap}
            className="absolute inset-x-[3px] top-[2px] h-[26px] rounded-[8px] bg-[#f6ecd9] text-white shadow-[inset_0_-2px_0_#d9cbb6,0_5px_0_#a698a0] will-change-transform"
          >
            <span className={cn("absolute inset-0 rounded-[8px] bg-[#dc1920] shadow-[inset_0_-2px_0_#c0182a,0_5px_0_#8f1a37] transition-opacity duration-120 motion-reduce:transition-none", !checked && "opacity-0")} />
            <span className={cn("absolute top-[3px] left-[5px] h-[2.5px] w-[9px] rounded-full", checked ? "bg-[#ee7478]" : "bg-white")} />
            <DrawnTick on={checked} className="absolute top-[3px] left-[3px] size-5" />
          </span>
        </span>
      </span>
      {label}
    </label>
  );
}
