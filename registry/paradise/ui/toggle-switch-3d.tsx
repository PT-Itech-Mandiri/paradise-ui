"use client";
import { cn } from "cn";
import * as React from "react";
import { useFeel } from "@/registry/paradise/lib/click-sound";
import { SPRINGS, useSpring } from "@/registry/paradise/lib/spring";

type SwitchTone = "teal" | "red" | "navy" | "yellow";
const TRACK: Record<SwitchTone, { on: string; shade: string; led: string }> = {
  teal: { on: "#1f7672", shade: "#165057", led: "#6ccbc2" },
  red: { on: "#dc1920", shade: "#991632", led: "#f27e82" },
  navy: { on: "#2a4f84", shade: "#1c335d", led: "#8db4e8" },
  yellow: { on: "#f5c400", shade: "#b88a12", led: "#fde68a" },
};

/**
 * Physical 3D rocker/slide toggle switch with recessed steel housing, LED indicator pip,
 * and a spring-snapping cel-shaded cap.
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
  const [own, setOwn] = React.useState(defaultChecked);
  const checked = given ?? own;
  const thumb = React.useRef<HTMLSpanElement>(null);
  const play = useFeel();

  const slide = useSpring(checked ? 1 : 0, SPRINGS.pop, (at, speed) => {
    if (!thumb.current) return;
    const x = at * 34;
    const stretch = Math.min(Math.abs(speed) * 0.025, 0.14);
    thumb.current.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0) scaleX(${(1 + stretch).toFixed(4)})`;
  });

  React.useEffect(() => {
    slide.to(checked ? 1 : 0, { set: SPRINGS.pop });
  }, [checked, slide]);

  const toggle = () => {
    if (disabled) return;
    const next = !checked;
    play(next ? "down" : "up");
    setOwn(next);
    onCheckedChange?.(next);
  };

  const paint = TRACK[tone];

  return (
    <div data-slot="toggle-switch-3d" className={cn("inline-flex items-center gap-3 select-none", className)}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label ?? "Toggle"}
        disabled={disabled}
        onClick={toggle}
        className="relative inline-flex h-11 w-20 shrink-0 cursor-pointer touch-manipulation items-center rounded-[15px] bg-[#3a3452] p-[4px] shadow-[inset_0_4px_0_#241d3d,0_4px_0_#2c1e5224] transition-colors duration-200 outline-none focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#0e0c18] dark:shadow-[inset_0_4px_0_#000,inset_0_0_0_1px_#5b5574]"
        style={
          checked
            ? { backgroundColor: paint.on, boxShadow: `inset 0 4px 0 ${paint.shade}, 0 4px 0 rgb(44 30 82 / 0.16)` }
            : undefined
        }
      >
        {/* ON / OFF indicator pips */}
        <span aria-hidden className="pointer-events-none flex w-full items-center justify-between px-2.5 text-[10px] font-extrabold tracking-wider">
          <span
            className={cn("size-2 rounded-full transition-opacity duration-160", checked ? "opacity-100" : "opacity-25")}
            style={{ backgroundColor: checked ? paint.led : "#f7f3ea" }}
          />
          <span className={cn("size-2 rounded-full border-2 border-[#f7f3ea]/60 transition-opacity duration-160", checked ? "opacity-20" : "opacity-80")} />
        </span>
        {/* Sliding 3D cel-shaded cap */}
        <span
          ref={thumb}
          aria-hidden
          className="pointer-events-none absolute top-[4px] left-[4px] flex h-[34px] w-[38px] items-center justify-center rounded-[11px] bg-[#f6ecd9] shadow-[inset_0_-3px_0_#d8cab6,0_3px_0_#9f93a0,0_5px_0_#2c1e5230] will-change-transform"
        >
          <span className="absolute top-[4px] left-[7px] h-[2.5px] w-3 rounded-full bg-white" />
          <span className="flex gap-[3px] *:h-3 *:w-[2.5px] *:rounded-full *:bg-[#a698a0]">
            <span />
            <span />
            <span />
          </span>
        </span>
      </button>
      {label && (
        <span
          onClick={toggle}
          className={cn("cursor-pointer text-sm font-bold text-foreground", disabled && "cursor-not-allowed opacity-50")}
        >
          {label}
        </span>
      )}
    </div>
  );
}
