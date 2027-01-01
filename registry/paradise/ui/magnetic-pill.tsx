"use client";
import { mergeProps } from "@base-ui/react/merge-props";
import { cn } from "cn";
import * as React from "react";
import { useFeel } from "@/registry/paradise/lib/click-sound";
import { finger, hand, paint, ring, TONE, type Tone } from "@/registry/paradise/lib/paint";
import { calm, SPRINGS, useSpring } from "@/registry/paradise/lib/spring";
import { DrawnTick } from "@/registry/paradise/ui/drawn-tick";

/** How far in a chosen one stays, of all its depth. */
const LATCHED = 0.55;
/**
 * A push-push pill. The first press catches it half way in and draws a tick in its socket, the next one lets it out. It
 * leans to the mouse a little before that. Its width never changes, so a row of filters stays where it is.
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
  const rest = selected ? LATCHED : 0;
  const draw = () => {
    const { x, y, press } = pos.current;
    if (wrap.current)
      wrap.current.style.transform = `translate3d(${x.toFixed(2)}px, calc(var(--depth) * ${press.toFixed(4)} + ${y.toFixed(2)}px), 0)`;
  };
  const sx = useSpring(0, SPRINGS.follow, (at) => {
    pos.current.x = at;
    draw();
  });
  const sy = useSpring(0, SPRINGS.follow, (at) => {
    pos.current.y = at;
    draw();
  });
  const sp = useSpring(rest, SPRINGS.press, (at) => {
    pos.current.press = at;
    draw();
  });
  const held = React.useRef(false);
  React.useEffect(() => {
    if (!held.current) sp.to(rest, { set: SPRINGS.pop });
  }, [rest, sp]);
  const down = () => {
    if (disabled || held.current) return;
    held.current = true;
    sp.to(1, { set: SPRINGS.press });
    play(selected ? "release" : "latch");
  };
  const up = () => {
    if (!held.current) return;
    held.current = false;
    sp.to(rest, { set: SPRINGS.pop });
  };
  const away = () => {
    sx.to(0, { set: SPRINGS.pop });
    sy.to(0, { set: SPRINGS.pop });
    up();
  };
  return (
    <button
      // Merged, so that as the trigger of a popup it still goes down and sounds.
      {...mergeProps<"button">(
        {
          type: "button",
          "aria-pressed": selected,
          disabled,
          onPointerMove: (e) => {
            if (disabled || calm() || e.pointerType === "touch") return;
            const r = e.currentTarget.getBoundingClientRect();
            sx.to(((e.clientX - r.left) / r.width - 0.5) * 6, { set: SPRINGS.follow });
            sy.to(((e.clientY - r.top) / r.height - 0.5) * 3, { set: SPRINGS.follow });
          },
          onPointerDown: (e) => e.button === 0 && down(),
          onPointerUp: up,
          onPointerLeave: away,
          onPointerCancel: away,
          onKeyDown: (e) => (e.key === " " || e.key === "Enter") && !e.repeat && down(),
          onKeyUp: up,
          onBlur: up,
          onClick,
          className: cn(
            TONE[selected ? tone : "cream"],
            paint,
            ring,
            hand,
            finger,
            "relative inline-block cursor-pointer rounded-full border-0 bg-transparent p-0 pb-(--depth) align-middle font-bold text-(--on) [--depth:5px] disabled:cursor-not-allowed disabled:opacity-50",
            className,
          ),
        },
        props,
      )}
      data-slot="magnetic-pill"
      data-feel=""
      data-selected={selected || undefined}
    >
      <span
        aria-hidden
        className="absolute inset-x-0 top-1/4 bottom-0 rounded-full bg-(--wall) shadow-[0_3px_5px_rgb(0_0_0/0.2)]"
      />
      <span
        ref={wrap}
        className={cn(
          "relative inline-flex items-center justify-center gap-2 rounded-full bg-(--cap) shadow-[inset_0_1px_0_var(--rim),inset_0_-1px_0_var(--dim)] will-change-transform",
          size === "sm" ? "h-8 pr-3.5 pl-2 text-xs" : "h-10 pr-4.5 pl-2.5 text-sm",
        )}
      >
        <span
          aria-hidden
          className={cn(
            "flex items-center justify-center rounded-full bg-(--wall) shadow-[inset_0_1.5px_2px_rgb(0_0_0/0.3)]",
            size === "sm" ? "size-4.5" : "size-5.5",
          )}
        >
          <DrawnTick on={selected} className={size === "sm" ? "size-3.5" : "size-4"} />
        </span>
        {children}
      </span>
    </button>
  );
}
