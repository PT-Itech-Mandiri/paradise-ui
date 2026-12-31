"use client";
import { IconDownload } from "@tabler/icons-react";
import { cn } from "cn";
import * as React from "react";
import { useFeel } from "@/registry/paradise/lib/click-sound";
import { calm, SPRINGS, useSpring } from "@/registry/paradise/lib/spring";
import { DrawnTick } from "@/registry/paradise/ui/drawn-tick";
import { pushTones, type Tone } from "@/registry/paradise/ui/push-button";

type Phase = "idle" | "loading" | "done";

/**
 * Download button that morphs into a recessed steel progress channel, fills smoothly,
 * then rebounds into a teal cap with a drawn tick.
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
  /** Optional async downloader; call `report(0..100)` as chunks arrive. */
  onDownload?: (report: (pct: number) => void) => Promise<void>;
  /** Duration in ms when simulating download progress without `onDownload`. */
  duration?: number;
  resetAfter?: number;
  disabled?: boolean;
  className?: string;
}) {
  const [phase, setPhase] = React.useState<Phase>("idle");
  const [pct, setPct] = React.useState(0);
  const bar = React.useRef<HTMLSpanElement>(null);
  const play = useFeel();
  const raf = React.useRef(0);
  const reset = React.useRef(0);

  const level = useSpring(0, { stiffness: 260, damping: 28 }, (at) => {
    if (bar.current) bar.current.style.transform = `translate3d(${((Math.min(at, 1) - 1) * 100).toFixed(2)}%, 0, 0)`;
  });

  React.useEffect(
    () => () => {
      cancelAnimationFrame(raf.current);
      clearTimeout(reset.current);
    },
    [],
  );

  const finish = () => {
    setPct(100);
    level.to(1, { now: calm() });
    setPhase("done");
    play("done");
    if (resetAfter > 0) {
      clearTimeout(reset.current);
      reset.current = window.setTimeout(() => {
        setPhase("idle");
        setPct(0);
        level.to(0, { now: true });
      }, resetAfter);
    }
  };

  const run = async () => {
    if (disabled || phase !== "idle") return;
    play("down");
    setPhase("loading");
    setPct(0);
    level.to(0, { now: true });
    if (onDownload) {
      try {
        await onDownload((p) => {
          const clamped = Math.max(0, Math.min(100, Math.round(p)));
          setPct(clamped);
          level.to(clamped / 100);
        });
        finish();
      } catch {
        setPhase("idle");
        setPct(0);
      }
      return;
    }
    if (calm()) {
      reset.current = window.setTimeout(finish, 350);
      return;
    }
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      // Ease-out curve feels like a real transfer
      const eased = 1 - (1 - t) ** 2.2;
      setPct(Math.round(eased * 100));
      level.to(eased, { set: SPRINGS.follow });
      if (t >= 1) finish();
      else raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };

  return (
    <button
      type="button"
      data-slot="download-morph-button"
      data-state={phase}
      disabled={disabled}
      aria-busy={phase === "loading" || undefined}
      onClick={run}
      className={cn(
        pushTones[tone],
        "[--wall:color-mix(in_oklab,var(--cap)_66%,#2c1e52)] [--foot:color-mix(in_oklab,var(--cap)_46%,#2c1e52)] [--light:color-mix(in_oklab,var(--cap)_68%,white)]",
        "relative inline-flex h-14 min-w-56 cursor-pointer touch-manipulation items-center justify-center rounded-[16px] border-0 bg-transparent p-0 font-extrabold select-none outline-none focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
    >
      {/* Morphing shell: raised 3D button at idle/done, slim recessed channel while loading */}
      <span
        className={cn(
          "relative flex w-full items-center justify-center overflow-hidden transition-[height,border-radius,background-color,box-shadow,transform] duration-260 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
          phase === "loading"
            ? "h-8 rounded-full bg-[#3a3452] shadow-[inset_0_3px_0_#241d3d] dark:bg-[#0e0c18] dark:shadow-[inset_0_3px_0_#000,inset_0_0_0_1px_#5b5574]"
            : phase === "done"
              ? "h-12 rounded-[15px] bg-[#1f7672] text-white shadow-[inset_0_-3px_0_#18515a,0_6px_0_#134048,0_10px_0_#2c1e5226]"
              : "h-12 rounded-[15px] bg-(--cap) text-(--on) shadow-[inset_0_-3px_0_var(--wall),0_6px_0_var(--wall),0_10px_0_#2c1e5226] active:translate-y-[4px] active:shadow-[inset_0_-2px_0_var(--wall),0_2px_0_var(--wall)]",
        )}
      >
        {/* Top specular pill when raised */}
        {phase !== "loading" && (
          <span
            aria-hidden
            className={cn(
              "pointer-events-none absolute top-[5px] left-[12px] h-[3.5px] w-14 rounded-full",
              phase === "done" ? "bg-[#6ccbc2]" : "bg-(--light)",
            )}
          />
        )}
        {/* Liquid bar when morphed into progress channel */}
        {phase === "loading" && (
          <span aria-hidden className="absolute inset-[3px] overflow-hidden rounded-full">
            <span
              ref={bar}
              className="absolute inset-0 rounded-full bg-[#dc1920] shadow-[inset_0_-3px_0_#9b1634] will-change-transform"
              style={{ transform: "translate3d(-100%, 0, 0)" }}
            >
              <span className="absolute inset-x-2 top-[3px] h-[3px] rounded-full bg-[#f27e82]" />
            </span>
          </span>
        )}
        {/* Foreground label / percentage / tick */}
        <span className="relative z-1 flex items-center gap-2 px-5 text-[15px]">
          {phase === "idle" && (
            <>
              <IconDownload aria-hidden className="size-5 shrink-0 stroke-[2.5]" />
              <span>{children}</span>
            </>
          )}
          {phase === "loading" && (
            <span className="text-xs font-extrabold tracking-wide text-white tabular-nums drop-shadow-[0_1px_1px_rgba(0,0,0,0.45)]">
              {pct}%
            </span>
          )}
          {phase === "done" && (
            <>
              <DrawnTick on className="size-5.5 text-white" />
              <span>{done}</span>
            </>
          )}
        </span>
      </span>
      <span role="status" className="sr-only">
        {phase === "loading" ? `Downloading ${pct} percent` : phase === "done" ? done : ""}
      </span>
    </button>
  );
}
