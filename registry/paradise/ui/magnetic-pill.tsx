"use client";
import { cn } from "cn";
import * as React from "react";
import { useFeel } from "@/registry/paradise/lib/click-sound";
import { calm, SPRINGS, useSpring } from "@/registry/paradise/lib/spring";
import { DrawnTick } from "@/registry/paradise/ui/drawn-tick";
import { pushTones, type Tone } from "@/registry/paradise/ui/push-button";

/**
 * Tactile 3D pill that magnetically leans toward the cursor on hover and presses down on click.
 * Respects `prefers-reduced-motion` and coarse touch pointers.
 */
export function MagneticPill({
  children,
  tone = "navy",
  selected = false,
  onClick,
  size = "md",
  disabled = false,
  className,
  ...props
}: Omit<React.ComponentProps<"button">, "onClick"> & {
  tone?: Tone;
  selected?: boolean;
  size?: "sm" | "md";
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
}) {
  const wrap = React.useRef<HTMLSpanElement>(null);
  const pos = React.useRef({ x: 0, y: 0, press: 0 });
  const play = useFeel();

  const paint = () => {
    if (!wrap.current) return;
    const { x, y, press } = pos.current;
    wrap.current.style.transform = `translate3d(${x.toFixed(2)}px, ${(y + press * 3.5).toFixed(2)}px, 0) scale(${(1 - press * 0.03).toFixed(4)})`;
  };

  const sx = useSpring(0, SPRINGS.follow, (at) => {
    pos.current.x = at;
    paint();
  });
  const sy = useSpring(0, SPRINGS.follow, (at) => {
    pos.current.y = at;
    paint();
  });
  const sp = useSpring(0, SPRINGS.press, (at) => {
    pos.current.press = at;
    paint();
  });

  const reset = () => {
    sx.to(0, { set: SPRINGS.pop });
    sy.to(0, { set: SPRINGS.pop });
    sp.to(0, { set: SPRINGS.pop });
  };

  return (
    <button
      type="button"
      data-slot="magnetic-pill"
      data-selected={selected || undefined}
      aria-pressed={selected}
      disabled={disabled}
      onPointerMove={(e) => {
        if (disabled || calm() || e.pointerType === "touch") return;
        const r = e.currentTarget.getBoundingClientRect();
        const dx = ((e.clientX - r.left) / r.width - 0.5) * 10;
        const dy = ((e.clientY - r.top) / r.height - 0.5) * 6;
        sx.to(dx, { set: SPRINGS.follow });
        sy.to(dy, { set: SPRINGS.follow });
      }}
      onPointerDown={(e) => {
        if (disabled || e.button !== 0) return;
        sp.to(1, { set: SPRINGS.press });
        play("down");
      }}
      onPointerUp={() => {
        sp.to(0, { set: SPRINGS.pop });
        play("up");
      }}
      onPointerLeave={reset}
      onPointerCancel={reset}
      onClick={onClick}
      className={cn(
        pushTones[selected ? tone : "cream"],
        "[--wall:color-mix(in_oklab,var(--cap)_66%,#2c1e52)] [--light:color-mix(in_oklab,var(--cap)_68%,white)]",
        "relative inline-block cursor-pointer touch-manipulation rounded-full border-0 bg-transparent p-0 pb-[5px] align-middle font-extrabold select-none outline-none focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    >
      <span
        ref={wrap}
        className={cn(
          "relative inline-flex items-center justify-center gap-1.5 rounded-full bg-(--cap) text-(--on) shadow-[inset_0_-2.5px_0_var(--wall),0_4px_0_var(--wall),0_6px_0_#2c1e5222] will-change-transform",
          size === "sm" ? "h-8 px-3.5 text-xs" : "h-10 px-4.5 text-sm",
        )}
      >
        <span aria-hidden className="pointer-events-none absolute top-[4px] left-[12px] h-[2.5px] w-7 rounded-full bg-(--light) opacity-85" />
        {selected && <DrawnTick on className="size-4 shrink-0" />}
        {children}
      </span>
    </button>
  );
}
