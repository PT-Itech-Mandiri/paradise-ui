"use client";
import { cn } from "cn";
import * as React from "react";
import { useFeel } from "@/registry/paradise/lib/click-sound";
import { useSpring } from "@/registry/paradise/lib/spring";
import { DrawnTick } from "@/registry/paradise/ui/drawn-tick";
import {
  moveCap,
  PushBody,
  pushRoot,
  type PushSize,
  pushTones,
  type Tone,
  usePress,
} from "@/registry/paradise/ui/push-button";

/**
 * For what cannot be undone. Hold it and it fills, let go and it runs empty. Someone with a screen reader or a switch
 * cannot hold, so a plain click asks to be pressed once more.
 */
export function HoldButton({
  children,
  onConfirm,
  time = 1100,
  tone = "red",
  size = "md",
  done = "Done",
  again = "Press again to confirm",
  className,
  disabled,
}: {
  children: string;
  onConfirm: () => void;
  /** Milliseconds to hold. */
  time?: number;
  tone?: Tone;
  size?: PushSize;
  done?: string;
  again?: string;
  className?: string;
  disabled?: boolean;
}) {
  const id = React.useId();
  const cap = React.useRef<HTMLSpanElement>(null);
  const shadow = React.useRef<HTMLSpanElement>(null);
  const bar = React.useRef<HTMLSpanElement>(null);
  const [state, setState] = React.useState<"idle" | "asked" | "done">("idle");
  const play = useFeel();
  const frame = React.useRef(0);
  const back = React.useRef(0);
  // How full it is. While held the clock fills it, let go a spring empties it from wherever it is.
  const level = useSpring(0, { stiffness: 170, damping: 26 }, (at) => {
    if (bar.current)
      bar.current.style.transform = `translate3d(${((Math.min(at, 1) - 1) * 100).toFixed(2)}%, 0, 0)`;
  });
  const press = usePress(
    (at) => moveCap(cap.current, shadow.current, at, press.lean.current * 0.4),
    { disabled: disabled || state === "done" },
  );
  const finish = () => {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    setState("done");
    play("done");
    onConfirm();
    press.up();
    clearTimeout(back.current);
    back.current = window.setTimeout(() => {
      setState("idle");
      level.to(0, { now: true });
    }, 1700);
  };
  const start = () => {
    if (disabled || state === "done" || frame.current) return;
    level.stop();
    let last = performance.now();
    let mark = Math.floor(level.at * 5);
    const tick = (now: number) => {
      level.at = Math.max(0, level.at) + (now - last) / time;
      last = now;
      level.paint(level.at, 0);
      const next = Math.floor(level.at * 5);
      if (next !== mark) play("notch", { at: level.at });
      mark = next;
      if (level.at >= 1) finish();
      else frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  };
  const stop = () => {
    if (!frame.current) return;
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    level.speed = 0;
    level.to(0);
  };
  React.useEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
      clearTimeout(back.current);
    },
    [],
  );
  const { on } = press;
  const key = (e: React.KeyboardEvent) => e.key === " " || e.key === "Enter";
  const words = state === "done" ? done : state === "asked" ? again : children;
  return (
    <button
      type="button"
      data-slot="hold-button"
      data-state={state}
      disabled={disabled}
      aria-describedby={id}
      data-feel=""
      className={cn(pushTones[tone], pushRoot({ size }), className)}
      onPointerDown={(e) => {
        on.onPointerDown(e);
        if (e.button === 0) start();
      }}
      onPointerUp={() => (on.onPointerUp(), stop())}
      onPointerLeave={() => (on.onPointerLeave(), stop())}
      onPointerCancel={() => (on.onPointerCancel(), stop())}
      onContextMenu={(e) => e.preventDefault()}
      onBlur={() => (on.onBlur(), stop())}
      onKeyDown={(e) => {
        if (!key(e)) return;
        e.preventDefault();
        on.onKeyDown(e);
        if (!e.repeat) start();
      }}
      onKeyUp={(e) => {
        on.onKeyUp(e);
        if (key(e)) stop();
      }}
      onClick={(e) => {
        // `detail` is 0 when no finger and no mouse made the click: a screen reader or a switch.
        if (e.detail !== 0 || state === "done") return;
        if (state === "asked") {
          level.to(1);
          finish();
        } else {
          setState("asked");
          back.current = window.setTimeout(() => setState("idle"), 5000);
        }
      }}
    >
      <PushBody
        cap={cap}
        shadow={shadow}
        size={size}
        under={
          <span aria-hidden className="absolute inset-0 overflow-hidden rounded-(--round)">
            <span
              ref={bar}
              className="absolute inset-0 border-r-3 border-(--foot) bg-(--wall)"
              style={{ transform: "translate3d(-100%, 0, 0)" }}
            />
          </span>
        }
      >
        {/* What it says now and what it says at the end lie on each other, so it keeps its width. */}
        <span className="relative grid place-items-center">
          <span
            aria-hidden={state !== "idle"}
            className={cn("col-start-1 row-start-1", state !== "idle" && "invisible")}
          >
            {children}
          </span>
          <span
            aria-hidden={state !== "done"}
            className={cn(
              "col-start-1 row-start-1 flex items-center gap-2",
              state !== "done" && "invisible",
            )}
          >
            <DrawnTick on={state === "done"} className="size-[1.4em]" />
            {done}
          </span>
          {state === "asked" && (
            <span className="absolute -inset-x-3 col-start-1 row-start-1 text-center text-xs leading-[1.15] whitespace-normal">
              {again}
            </span>
          )}
        </span>
      </PushBody>
      <span id={id} className="sr-only">
        Hold to confirm
      </span>
      <span role="status" className="sr-only">
        {state === "idle" ? "" : words}
      </span>
    </button>
  );
}
