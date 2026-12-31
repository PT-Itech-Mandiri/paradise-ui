"use client";
import { cn } from "cn";
import * as React from "react";
import { useFeel } from "@/registry/paradise/lib/click-sound";
import { calm, SPRINGS, useSpring } from "@/registry/paradise/lib/spring";

type CardTone = "cream" | "navy" | "red" | "teal" | "yellow";
const ACCENT: Record<CardTone, { bar: string; edge: string; shade: string }> = {
  cream: { bar: "bg-[#9aa0a8]", edge: "border-[#d8ccb8] dark:border-[#3c4353]", shade: "#b8aea0" },
  navy: { bar: "bg-[#22426f]", edge: "border-[#22426f]/30 dark:border-[#5e82b8]/40", shade: "#22426f" },
  red: { bar: "bg-[#dc1920]", edge: "border-[#dc1920]/30 dark:border-[#ff5a55]/40", shade: "#a6162e" },
  teal: { bar: "bg-[#1f7672]", edge: "border-[#1f7672]/30 dark:border-[#6ccbc2]/40", shade: "#1b5960" },
  yellow: { bar: "bg-[#f5c400]", edge: "border-[#d6a700]/45 dark:border-[#f5c400]/40", shade: "#b88c12" },
};

/**
 * Tactile 3D press and tilt card with spring-damped pointer lean and crisp click-down depth.
 * Tilt is automatically disabled under `prefers-reduced-motion` and coarse touch pointers.
 */
export function TactileCard({
  tone = "navy",
  children,
  onClick,
  disabled = false,
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "onClick"> & {
  tone?: CardTone;
  onClick?: () => void;
  disabled?: boolean;
}) {
  const surface = React.useRef<HTMLDivElement>(null);
  const state = React.useRef({ rx: 0, ry: 0, press: 0 });
  const play = useFeel();

  const render = () => {
    if (!surface.current) return;
    const { rx, ry, press } = state.current;
    surface.current.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translate3d(0, ${(press * 5).toFixed(2)}px, 0)`;
  };

  const sRx = useSpring(0, SPRINGS.follow, (v) => {
    state.current.rx = v;
    render();
  });
  const sRy = useSpring(0, SPRINGS.follow, (v) => {
    state.current.ry = v;
    render();
  });
  const sPress = useSpring(0, SPRINGS.press, (v) => {
    state.current.press = v;
    render();
  });

  const reset = () => {
    sRx.to(0, { set: SPRINGS.pop });
    sRy.to(0, { set: SPRINGS.pop });
    sPress.to(0, { set: SPRINGS.pop });
  };

  const interactive = Boolean(onClick);
  const style = ACCENT[tone];

  return (
    <div
      data-slot="tactile-card"
      role={interactive ? "button" : undefined}
      tabIndex={interactive && !disabled ? 0 : undefined}
      aria-disabled={disabled || undefined}
      onPointerMove={(e) => {
        if (disabled || calm() || e.pointerType === "touch") return;
        const r = e.currentTarget.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        sRx.to(-ny * 7, { set: SPRINGS.follow });
        sRy.to(nx * 7, { set: SPRINGS.follow });
      }}
      onPointerDown={(e) => {
        if (disabled || e.button !== 0) return;
        sPress.to(1, { set: SPRINGS.press });
        if (interactive) play("down");
      }}
      onPointerUp={() => {
        sPress.to(0, { set: SPRINGS.pop });
        if (interactive) play("up");
      }}
      onPointerLeave={reset}
      onPointerCancel={reset}
      onClick={() => !disabled && onClick?.()}
      onKeyDown={(e) => {
        if (!interactive || disabled) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          sPress.to(1, { set: SPRINGS.press });
          play("down");
          onClick?.();
          window.setTimeout(() => sPress.to(0, { set: SPRINGS.pop }), 110);
        }
      }}
      className={cn(
        "relative pb-[7px] outline-none select-none focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ring",
        interactive && !disabled && "cursor-pointer touch-manipulation",
        disabled && "cursor-not-allowed opacity-55",
        className,
      )}
      {...props}
    >
      {/* Solid 3D base pedestal */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-3 bottom-0 rounded-[20px] opacity-30 dark:opacity-55"
        style={{ background: style.shade }}
      />
      {/* Tilting top card face */}
      <div
        ref={surface}
        className={cn(
          "relative overflow-hidden rounded-[20px] border-2 bg-card p-5 text-card-foreground shadow-[0_6px_0_rgb(44_30_82/0.12)] will-change-transform dark:shadow-[0_6px_0_rgb(0_0_0/0.45)]",
          style.edge,
        )}
      >
        <span aria-hidden className={cn("absolute inset-x-0 top-0 h-1.5", style.bar)} />
        {children}
      </div>
    </div>
  );
}
