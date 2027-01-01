"use client";
import { mergeProps } from "@base-ui/react/merge-props";
import { cn } from "cn";
import * as React from "react";
import { useFeel } from "@/registry/paradise/lib/click-sound";
import { ground, hand, housing, paint, ring, TONE } from "@/registry/paradise/lib/paint";
import { calm, SPRINGS, useSpring } from "@/registry/paradise/lib/spring";

type CardTone = "cream" | "navy" | "red" | "teal" | "yellow";

/**
 * A slab on four springs, for a whole card that is one button. It gives way on the side where it is pressed and settles
 * back level. Under a mouse it leans a little, for a finger and for those who want no movement it does not.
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

  return (
    <div
      {...mergeProps<"div">(
        {
          onPointerMove: (e) => {
            if (disabled || calm() || e.pointerType === "touch") return;
            const r = e.currentTarget.getBoundingClientRect();
            const nx = (e.clientX - r.left) / r.width - 0.5;
            const ny = (e.clientY - r.top) / r.height - 0.5;
            sRx.to(-ny * 4, { set: SPRINGS.follow });
            sRy.to(nx * 4, { set: SPRINGS.follow });
          },
          onPointerDown: (e) => {
            if (disabled || !interactive || e.button !== 0) return;
            const r = e.currentTarget.getBoundingClientRect();
            // The corner under the finger goes down first.
            if (!calm()) {
              sRx.to(-((e.clientY - r.top) / r.height - 0.5) * 9, { set: SPRINGS.press });
              sRy.to(((e.clientX - r.left) / r.width - 0.5) * 9, { set: SPRINGS.press });
            }
            sPress.to(1, { set: SPRINGS.press });
            play("down");
          },
          onPointerUp: () => {
            reset();
            if (interactive && !disabled) play("up");
          },
          onPointerLeave: reset,
          onPointerCancel: reset,
          onClick: () => !disabled && onClick?.(),
          onKeyDown: (e) => {
            if (!interactive || disabled) return;
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              sPress.to(1, { set: SPRINGS.press });
              play("down");
              onClick?.();
              window.setTimeout(() => sPress.to(0, { set: SPRINGS.pop }), 110);
            }
          },
          className: cn(
            housing,
            "relative rounded-[max(3px,min(var(--r-box),18px))] pb-[7px]",
            interactive && [ring, hand],
            interactive && !disabled && "cursor-pointer",
            disabled && "cursor-not-allowed opacity-55",
            className,
          ),
        },
        props,
      )}
      data-slot="tactile-card"
      data-feel=""
      role={interactive ? "button" : undefined}
      tabIndex={interactive && !disabled ? 0 : undefined}
      aria-disabled={disabled || undefined}
    >
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-x-[3px] bottom-0 h-1/2 rounded-[inherit]",
          ground,
        )}
      />
      {/* The base it is pressed into */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-4 bottom-0 rounded-[inherit] bg-(--body-dim)"
      />
      <div
        ref={surface}
        className="relative overflow-hidden rounded-[inherit] bg-card p-5 pl-7 text-card-foreground shadow-[inset_0_-2px_0_color-mix(in_oklab,var(--card)_88%,black),inset_0_0_0_1px_color-mix(in_oklab,var(--card)_90%,black)] will-change-transform"
      >
        {/* A painted strip let into the edge, to tell the cards apart */}
        <span
          aria-hidden
          className={cn(
            TONE[tone],
            paint,
            "absolute top-4 bottom-4 left-3 w-1.5 rounded-full bg-(--cap) shadow-[inset_0_1px_1px_var(--wall)]",
          )}
        />
        {children}
      </div>
    </div>
  );
}
