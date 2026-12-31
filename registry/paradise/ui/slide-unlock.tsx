"use client";
import { IconChevronsRight, IconLock, IconLockOpen } from "@tabler/icons-react";
import { cn } from "cn";
import * as React from "react";
import { useFeel } from "@/registry/paradise/lib/click-sound";
import { useDrag } from "@/registry/paradise/lib/drag";
import {
  cap,
  hand,
  housing,
  paint,
  ring,
  slot,
  TONE,
  type Tone,
} from "@/registry/paradise/lib/paint";
import { calm, SPRINGS, useSpring } from "@/registry/paradise/lib/spring";
import { DrawnTick } from "@/registry/paradise/ui/drawn-tick";

const HANDLE = 56;
/** Teeth in the rail: it clicks over each of them, faster the faster it is pushed. */
const TEETH = 9;
/**
 * A bolt on a rail, for one step that has to be meant. Drag it to the end, throw it, or press Enter. Let go too early and
 * the spring pulls it back over the same teeth.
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
  const words = React.useRef<HTMLSpanElement>(null);
  const tooth = React.useRef(0);
  const [unlocked, setUnlocked] = React.useState(false);
  const open = React.useRef(false);
  const back = React.useRef(0);
  const play = useFeel();
  const way = () => Math.max(1, (track.current?.clientWidth ?? 268) - HANDLE - 10);
  const spring = useSpring(0, SPRINGS.pop, (at) => {
    const x = Math.max(-0.01, Math.min(1.015, at)) * way();
    if (handle.current) handle.current.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
    if (fill.current)
      fill.current.style.transform = `translate3d(calc(-100% + ${(x + HANDLE / 2).toFixed(2)}px), 0, 0)`;
    if (words.current) words.current.style.opacity = Math.max(0, 1 - at * 1.6).toFixed(3);
    const t = Math.floor(at * TEETH + 0.02);
    // Told to a screen reader without drawing the part again. Once it is open that is 100, wherever the bolt still is.
    if (t !== tooth.current && at >= 0 && at <= 1) {
      tooth.current = t;
      if (!open.current) track.current?.setAttribute("aria-valuenow", String(Math.round((t / TEETH) * 100)));
      if (!calm()) play("notch", { at: at * 0.8, loud: 0.75 });
    }
  });
  React.useEffect(() => () => clearTimeout(back.current), []);
  const finish = () => {
    open.current = true;
    setUnlocked(true);
    spring.to(1, { set: SPRINGS.press });
    play("lever");
    onUnlock?.();
    if (resetAfter <= 0) return;
    clearTimeout(back.current);
    back.current = window.setTimeout(() => {
      open.current = false;
      setUnlocked(false);
      spring.to(0, { set: SPRINGS.follow });
    }, resetAfter);
  };
  const from = React.useRef(0);
  const drag = useDrag({
    disabled: disabled || unlocked,
    start: () => {
      from.current = spring.at;
      play("up", { loud: 0.6 });
    },
    move: ({ dx }) =>
      spring.to(Math.max(0, Math.min(1, from.current + dx / way())), { set: SPRINGS.press }),
    end: ({ vx, moved }) => {
      // Thrown hard enough it gets there by itself.
      if (moved && spring.target + (vx / way()) * 0.16 >= 0.86) finish();
      else spring.to(0, { set: SPRINGS.pop });
    },
  });
  return (
    <div
      ref={track}
      data-slot="slide-unlock"
      data-feel=""
      data-state={unlocked ? "unlocked" : "locked"}
      role="slider"
      tabIndex={disabled ? -1 : 0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={unlocked ? 100 : 0}
      aria-valuetext={unlocked ? done : "Not yet"}
      aria-disabled={disabled || undefined}
      {...drag}
      onKeyDown={(e) => {
        if (disabled || unlocked) return;
        const by = {
          Enter: 1,
          " ": 1,
          End: 1,
          ArrowRight: 0.25,
          ArrowUp: 0.25,
          ArrowLeft: -0.25,
          ArrowDown: -0.25,
          Home: -1,
        }[e.key];
        if (by === undefined) return;
        e.preventDefault();
        const to = Math.max(0, Math.min(1, spring.target + by));
        if (to >= 1) finish();
        else spring.to(to, { set: SPRINGS.follow });
      }}
      className={cn(
        housing,
        slot,
        ring,
        hand,
        "relative flex h-15 w-full max-w-sm cursor-grab touch-pan-y items-center overflow-hidden rounded-[max(5px,min(var(--r-control)*1.5,18px))] active:cursor-grabbing aria-disabled:cursor-not-allowed aria-disabled:opacity-50",
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          TONE[unlocked ? "teal" : tone],
          "absolute inset-[4px] overflow-hidden rounded-[max(4px,min(var(--r-control)*1.3,14px))]",
        )}
      >
        <span ref={fill} className="absolute inset-0 bg-(--cap) opacity-55 will-change-transform" />
      </span>
      {/* The teeth of the rail */}
      <span
        aria-hidden
        className="absolute inset-x-[34px] bottom-[9px] flex justify-between *:h-[5px] *:w-[2px] *:rounded-full *:bg-(--on-slot) *:opacity-35"
      >
        {Array.from({ length: TEETH + 1 }, (_, i) => (
          // oxlint-disable-next-line react/no-array-index-key
          <span key={i} />
        ))}
      </span>
      <span
        ref={words}
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-0 flex items-center justify-center gap-1.5 pl-14 text-sm font-bold text-(--on-slot)",
          unlocked && "invisible",
        )}
      >
        {label}
        <IconChevronsRight className="size-4 opacity-70" />
      </span>
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-0 flex items-center justify-center gap-1.5 pr-14 text-sm font-bold text-white transition-opacity duration-(--m-fast) motion-reduce:transition-none",
          !unlocked && "opacity-0",
        )}
      >
        <DrawnTick on={unlocked} className="size-5" />
        {done}
      </span>
      <span
        ref={handle}
        aria-hidden
        className={cn(
          TONE[unlocked ? "teal" : tone],
          paint,
          cap,
          "pointer-events-none absolute top-[5px] left-[5px] flex h-[45px] items-center justify-center rounded-[max(4px,min(var(--r-control)*1.1,13px))] [--depth:5px] will-change-transform",
        )}
        style={{ width: HANDLE }}
      >
        {unlocked ? (
          <IconLockOpen className="size-5.5" stroke={2.4} />
        ) : (
          <IconLock className="size-5.5" stroke={2.4} />
        )}
      </span>
      <span role="status" className="sr-only">
        {unlocked ? done : ""}
      </span>
    </div>
  );
}
