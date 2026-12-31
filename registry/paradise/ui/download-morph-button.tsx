"use client";
import { IconDownload } from "@tabler/icons-react";
import { cn } from "cn";
import * as React from "react";
import { useFeel } from "@/registry/paradise/lib/click-sound";
import { slot } from "@/registry/paradise/lib/paint";
import { calm, SPRINGS, useSpring } from "@/registry/paradise/lib/spring";
import { DrawnTick } from "@/registry/paradise/ui/drawn-tick";
import {
  moveCap,
  PushBody,
  pushRoot,
  pushTones,
  type Tone,
  usePress,
} from "@/registry/paradise/ui/push-button";

type Phase = "idle" | "loading" | "done";

/**
 * A download button that stays down while it works. A window opens in the cap, the paint runs through it with the number,
 * and when it is there the cap comes up again with a tick. The button keeps its size all the way.
 */
export function DownloadMorphButton({
  children = "Download spec PDF",
  done = "Saved",
  tone = "navy",
  onDownload,
  duration = 1600,
  resetAfter = 1800,
  disabled = false,
  className,
}: {
  children?: React.ReactNode;
  done?: string;
  tone?: Tone;
  /** Call `report(0..100)` as the parts arrive. */
  onDownload?: (report: (pct: number) => void) => Promise<void>;
  /** Milliseconds, when there is no `onDownload` and it only shows the way. */
  duration?: number;
  resetAfter?: number;
  disabled?: boolean;
  className?: string;
}) {
  const [phase, setPhase] = React.useState<Phase>("idle");
  const cap = React.useRef<HTMLSpanElement>(null);
  const shadow = React.useRef<HTMLSpanElement>(null);
  const bar = React.useRef<HTMLSpanElement>(null);
  const number = React.useRef<HTMLSpanElement>(null);
  const play = useFeel();
  const frame = React.useRef(0);
  const back = React.useRef(0);
  const level = useSpring(0, { stiffness: 260, damping: 28 }, (at) => {
    const share = Math.max(0, Math.min(1, at));
    if (bar.current)
      bar.current.style.transform = `translate3d(${((share - 1) * 100).toFixed(2)}%, 0, 0)`;
    // Written by hand: a number that runs must not draw the button again each time.
    if (number.current) number.current.textContent = `${Math.round(share * 100)}%`;
  });
  const press = usePress((at) => moveCap(cap.current, shadow.current, at, press.lean.current), {
    rest: phase === "loading" ? 0.8 : 0,
    disabled: disabled || phase !== "idle",
  });
  React.useEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
      clearTimeout(back.current);
    },
    [],
  );
  const finish = () => {
    level.to(1, { now: true });
    setPhase("done");
    play("done");
    if (resetAfter <= 0) return;
    back.current = window.setTimeout(() => setPhase("idle"), resetAfter);
  };
  const run = async () => {
    if (disabled || phase !== "idle") return;
    setPhase("loading");
    level.to(0, { now: true });
    if (onDownload) {
      try {
        await onDownload((p) => level.to(Math.max(0, Math.min(100, p)) / 100));
        finish();
      } catch {
        play("deny");
        setPhase("idle");
      }
      return;
    }
    if (calm()) {
      back.current = window.setTimeout(finish, 350);
      return;
    }
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      level.to(1 - (1 - t) ** 2.2, { set: SPRINGS.follow });
      if (t >= 1) finish();
      else frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  };
  const part =
    "col-start-1 row-start-1 flex items-center justify-center gap-2 transition-[translate,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none";
  return (
    <button
      type="button"
      data-slot="download-morph-button"
      data-feel=""
      data-state={phase}
      disabled={disabled}
      aria-busy={phase === "loading" || undefined}
      onClick={run}
      {...press.on}
      className={cn(
        pushTones[phase === "done" ? "teal" : tone],
        pushRoot({ size: "md" }),
        className,
      )}
    >
      <PushBody
        cap={cap}
        shadow={shadow}
        className="min-w-56"
        under={
          <span
            aria-hidden
            className={cn(
              slot,
              "absolute inset-[9px] overflow-hidden rounded-[calc(var(--round)-6px)] bg-(--foot) transition-[opacity,scale] duration-220 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
              phase !== "loading" && "scale-y-50 opacity-0",
            )}
          >
            <span
              ref={bar}
              className="absolute inset-[3px] rounded-[calc(var(--round)-8px)] bg-[#1f7672]"
              style={{ transform: "translate3d(-100%, 0, 0)" }}
            />
          </span>
        }
      >
        <span className="relative grid">
          <span
            className={cn(
              part,
              "[&_svg]:size-5 [&_svg]:shrink-0",
              phase !== "idle" && "-translate-y-3 opacity-0",
            )}
          >
            <IconDownload aria-hidden stroke={2.5} />
            {children}
          </span>
          <span
            aria-hidden
            className={cn(
              part,
              "text-sm text-white tabular-nums",
              phase === "idle" && "translate-y-3 opacity-0",
              phase === "done" && "opacity-0",
            )}
          >
            <span ref={number}>0%</span>
          </span>
          <span
            aria-hidden={phase !== "done"}
            className={cn(part, phase !== "done" && "invisible opacity-0")}
          >
            <DrawnTick on={phase === "done"} className="size-5.5" />
            {done}
          </span>
        </span>
      </PushBody>
      <span role="status" className="sr-only">
        {phase === "loading" ? "Downloading" : phase === "done" ? done : ""}
      </span>
    </button>
  );
}
