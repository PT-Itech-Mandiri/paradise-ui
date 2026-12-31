"use client";
import { IconChevronsRight } from "@tabler/icons-react";
import { cn } from "cn";
import * as React from "react";
import { useFeel } from "@/registry/paradise/lib/click-sound";
import { SPRINGS, useSpring } from "@/registry/paradise/lib/spring";
import { DrawnTick } from "@/registry/paradise/ui/drawn-tick";
import { pushTones, type Tone } from "@/registry/paradise/ui/push-button";

/**
 * Slide-to-confirm control in lobby-art cel style. Drag the chunky 3D handle across the track to unlock,
 * or press Enter / Space / ArrowRight from the keyboard.
 */
export function SlideUnlock({
  label = "Slide to dispatch",
  done = "Dispatched",
  tone = "red",
  onUnlock,
  resetAfter = 2200,
  disabled = false,
  className,
}: {
  label?: string;
  done?: string;
  tone?: Tone;
  onUnlock?: () => void;
  /** Milliseconds before resetting after unlock. Set 0 to stay unlocked. */
  resetAfter?: number;
  disabled?: boolean;
  className?: string;
}) {
  const track = React.useRef<HTMLDivElement>(null);
  const handle = React.useRef<HTMLSpanElement>(null);
  const fill = React.useRef<HTMLSpanElement>(null);
  const [unlocked, setUnlocked] = React.useState(false);
  const [pct, setPct] = React.useState(0);
  const drag = React.useRef<{ startX: number; max: number; at: number } | null>(null);
  const resetTimer = React.useRef(0);
  const play = useFeel();

  const spring = useSpring(0, SPRINGS.pop, (at) => {
    const clamped = Math.max(0, Math.min(1, at));
    const max = Math.max(0, (track.current?.clientWidth ?? 260) - 62);
    if (handle.current) handle.current.style.transform = `translate3d(${(clamped * max).toFixed(2)}px, 0, 0)`;
    if (fill.current) fill.current.style.transform = `scaleX(${(0.08 + clamped * 0.92).toFixed(4)})`;
  });

  React.useEffect(() => () => clearTimeout(resetTimer.current), []);

  const complete = () => {
    if (unlocked) return;
    setUnlocked(true);
    setPct(100);
    spring.to(1, { set: SPRINGS.pop });
    play("done");
    onUnlock?.();
    if (resetAfter > 0) {
      clearTimeout(resetTimer.current);
      resetTimer.current = window.setTimeout(() => {
        setUnlocked(false);
        setPct(0);
        spring.to(0, { set: SPRINGS.pop });
      }, resetAfter);
    }
  };

  const endDrag = () => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    if (d.at >= 0.82) complete();
    else {
      setPct(0);
      spring.to(0, { set: SPRINGS.pop });
      play("up");
    }
  };

  return (
    <div
      ref={track}
      data-slot="slide-unlock"
      data-state={unlocked ? "unlocked" : "locked"}
      role="slider"
      tabIndex={disabled ? -1 : 0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      aria-valuetext={unlocked ? done : `${pct}%`}
      aria-disabled={disabled || undefined}
      onPointerDown={(e) => {
        if (disabled || unlocked || e.button !== 0) return;
        const max = Math.max(1, e.currentTarget.clientWidth - 62);
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = { startX: e.clientX, max, at: 0 };
        play("down");
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d) return;
        const next = Math.max(0, Math.min(1, (e.clientX - d.startX) / d.max));
        const prevStep = Math.floor(d.at * 6);
        const nextStep = Math.floor(next * 6);
        if (nextStep > prevStep) play("notch");
        d.at = next;
        setPct(Math.round(next * 100));
        spring.to(next, { set: SPRINGS.press });
      }}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onKeyDown={(e) => {
        if (disabled || unlocked) return;
        if (e.key === "Enter" || e.key === " " || e.key === "End") {
          e.preventDefault();
          complete();
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          const next = Math.min(100, pct + 25);
          if (next >= 100) complete();
          else {
            setPct(next);
            spring.to(next / 100, { set: SPRINGS.pop });
            play("notch");
          }
        } else if (e.key === "ArrowLeft" || e.key === "Home") {
          e.preventDefault();
          setPct(0);
          spring.to(0, { set: SPRINGS.pop });
        }
      }}
      className={cn(
        pushTones[tone],
        "[--wall:color-mix(in_oklab,var(--cap)_66%,#2c1e52)] [--light:color-mix(in_oklab,var(--cap)_68%,white)]",
        "relative flex h-15 w-full max-w-sm cursor-grab touch-none items-center overflow-hidden rounded-[18px] bg-[#3a3452] p-[5px] shadow-[inset_0_4px_0_#241d3d,0_4px_0_#2c1e5224] outline-none select-none focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ring active:cursor-grabbing aria-disabled:cursor-not-allowed aria-disabled:opacity-50 dark:bg-[#0e0c18] dark:shadow-[inset_0_4px_0_#000,inset_0_0_0_1px_#5b5574]",
        className,
      )}
    >
      {/* Trailing painted fill */}
      <span
        ref={fill}
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-[5px] origin-left rounded-[13px] transition-colors duration-200 will-change-transform motion-reduce:transition-none",
          unlocked ? "bg-[#1f7672]" : "bg-(--cap)/35",
        )}
        style={{ transform: "scaleX(0.08)" }}
      />
      {/* Centered track label */}
      <span
        aria-hidden
        className={cn(
          "pointer-events-none relative z-1 flex w-full items-center justify-center gap-1.5 pl-8 text-sm font-extrabold tracking-tight text-[#f7f3ea] transition-opacity duration-160 motion-reduce:transition-none",
          unlocked && "pl-0",
        )}
      >
        {unlocked ? (
          <>
            <DrawnTick on className="size-5 text-white" />
            {done}
          </>
        ) : (
          <>
            <span>{label}</span>
            <IconChevronsRight className="size-4 opacity-70" />
          </>
        )}
      </span>
      {/* Chunky 3D sliding cap */}
      <span
        ref={handle}
        aria-hidden
        className={cn(
          "pointer-events-none absolute top-[5px] left-[5px] z-2 flex h-[48px] w-[52px] items-center justify-center rounded-[13px] will-change-transform",
          unlocked ? "bg-[#1f7672] text-white shadow-[inset_0_-3px_0_#165359,0_2px_0_#143d46]" : "bg-(--cap) text-(--on) shadow-[inset_0_-3px_0_var(--wall),0_3px_0_rgb(20_16_38/0.35)]",
        )}
      >
        <span className="absolute top-[5px] left-[9px] h-[3px] w-4 rounded-full bg-(--light) opacity-90" />
        {unlocked ? (
          <DrawnTick on className="size-5.5 text-white" />
        ) : (
          <IconChevronsRight className="size-5.5 stroke-[2.8]" />
        )}
      </span>
      <span role="status" className="sr-only">
        {unlocked ? done : ""}
      </span>
    </div>
  );
}
