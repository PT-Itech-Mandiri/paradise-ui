"use client";
import { cn } from "cn";
import * as React from "react";
import { useFeel } from "@/registry/paradise/lib/click-sound";
import { useDrag } from "@/registry/paradise/lib/drag";
import { Turn } from "@/registry/paradise/lib/motion";
import {
  ground,
  hand,
  housing,
  paint,
  plate,
  TONE,
  type Tone,
} from "@/registry/paradise/lib/paint";
import { calm, useSpring } from "@/registry/paradise/lib/spring";

/** The cord hangs this long, and trips the switch when it is pulled this much further. */
const LONG = 62;
const TRIP = 34;
const SNAP = { stiffness: 420, damping: 14 };
const HELD = { stiffness: 1500, damping: 70 };

/**
 * A cord to pull for something fresh: new prices, new orders. It clicks when it has been pulled far enough, and what it
 * calls begins when it is let go. The wheel in the box turns until the promise is through, and the cord swings out.
 */
export function PullCord({
  children,
  note,
  onPull,
  tone = "red",
  words = "beside",
  disabled = false,
  className,
}: {
  /** What a pull does: "Fetch new prices". */
  children: string;
  /** A second line, such as when it was last done. */
  note?: string;
  onPull: () => void | Promise<unknown>;
  tone?: Tone;
  /** Where the words stand. Under the cord takes no more room than the cord. */
  words?: "beside" | "under";
  disabled?: boolean;
  className?: string;
}) {
  const [busy, setBusy] = React.useState(false);
  const cord = React.useRef<HTMLSpanElement>(null);
  const line = React.useRef<HTMLSpanElement>(null);
  const bead = React.useRef<HTMLSpanElement>(null);
  const wheel = React.useRef<SVGGElement>(null);
  const tripped = React.useRef(false);
  const later = React.useRef(0);
  const play = useFeel();
  const pull = useSpring(0, SNAP, (at) => {
    if (line.current) line.current.style.transform = `scaleY(${((LONG + at) / LONG).toFixed(4)})`;
    if (bead.current) bead.current.style.transform = `translate3d(0, ${at.toFixed(2)}px, 0)`;
    if (!busy && wheel.current) wheel.current.style.transform = `rotate(${(at * 4).toFixed(1)}deg)`;
  });
  const swing = useSpring(0, { stiffness: 70, damping: 3.2 }, (at) => {
    if (cord.current) cord.current.style.transform = `rotate(${at.toFixed(3)}deg)`;
  });
  React.useEffect(() => () => clearTimeout(later.current), []);
  React.useEffect(() => {
    if (!busy || calm()) return;
    const run = wheel.current?.animate?.(
      [{ transform: "rotate(0)" }, { transform: "rotate(360deg)" }],
      { duration: 900, iterations: Number.POSITIVE_INFINITY },
    );
    run?.finished?.catch(() => undefined);
    return () => run?.cancel();
  }, [busy]);
  const call = () => {
    const work = onPull();
    if (!(work instanceof Promise)) return;
    setBusy(true);
    void work
      .then(
        () => play("done"),
        () => play("deny"),
      )
      .finally(() => setBusy(false));
  };
  const trip = (now: boolean) => {
    if (now === tripped.current) return;
    tripped.current = now;
    play(now ? "latch" : "release", { at: 0.55 });
  };
  const off = disabled || busy;
  const drag = useDrag({
    disabled: off,
    move: ({ dx, dy, moved }) => {
      if (!moved) return;
      const far = Math.max(-6, dy);
      // Light until the switch, stiff behind it.
      const at = far < TRIP ? far : TRIP + (1 - Math.exp(-(far - TRIP) / 40)) * 14;
      pull.to(at, { set: HELD });
      swing.to(Math.max(-24, Math.min(24, (Math.atan2(-dx, LONG + at) * 180) / Math.PI)), {
        set: { stiffness: 900, damping: 60 },
      });
      trip(at >= TRIP - 1);
    },
    end: ({ moved }) => {
      if (!moved) return;
      const go = tripped.current;
      trip(false);
      pull.to(0, { set: SNAP });
      swing.to(0, { set: { stiffness: 70, damping: 3.2 } });
      if (go) call();
    },
  });
  const click = () => {
    if (off) return;
    trip(true);
    pull.to(TRIP + 3, { set: { stiffness: 700, damping: 40 } });
    later.current = window.setTimeout(() => {
      trip(false);
      pull.to(0, { set: SNAP });
      swing.to(0, { kick: 34, set: { stiffness: 70, damping: 3.2 } });
      call();
    }, 170);
  };
  const said = busy ? "On its way" : (note ?? "Pull and let go");
  return (
    <div
      data-slot="pull-cord"
      data-feel=""
      className={cn(
        housing,
        words === "under"
          ? "relative inline-flex flex-col items-center"
          : "relative inline-flex h-[176px] items-start gap-3",
        disabled && "opacity-50",
        className,
      )}
    >
      <span className={cn("relative w-[72px]", words === "under" && "h-[164px]")}>
        <span
          aria-hidden
          className={cn(
            plate,
            "relative z-1 flex h-[58px] w-[72px] items-center justify-center rounded-[max(4px,min(var(--r-control)*1.1,13px))]",
          )}
        >
          <svg viewBox="-20 -20 40 40" className="size-10">
            <circle r={18} className="fill-(--body-dim)" />
            <g ref={wheel}>
              <circle r={15} fill="#5d626a" />
              {[0, 120, 240].map((deg) => (
                <circle
                  key={deg}
                  r={4.2}
                  cx={Math.cos((deg * Math.PI) / 180) * 8}
                  cy={Math.sin((deg * Math.PI) / 180) * 8}
                  className="fill-(--body)"
                />
              ))}
            </g>
            <circle r={2.6} className="fill-(--body-dim)" />
          </svg>
        </span>
        <button
          type="button"
          aria-busy={busy || undefined}
          aria-disabled={busy || undefined}
          disabled={disabled}
          onClick={click}
          {...drag}
          className={cn(
            TONE[tone],
            paint,
            hand,
            "peer absolute top-[54px] left-[14px] h-[112px] w-11 cursor-grab touch-none rounded-[10px] outline-none active:cursor-grabbing aria-disabled:cursor-progress disabled:cursor-not-allowed",
          )}
        >
          <span
            ref={cord}
            aria-hidden
            className="absolute inset-0 origin-top will-change-transform"
          >
            <span
              ref={line}
              className="absolute top-0 left-1/2 -ml-[1.5px] w-[3px] origin-top bg-[repeating-linear-gradient(-35deg,#a08b66_0_3px,#7e6b4b_3px_5px)]"
              style={{ height: LONG }}
            />
            <span
              ref={bead}
              className="absolute left-1/2 -ml-[15px] block h-[40px] w-[30px]"
              style={{ top: LONG - 5 }}
            >
              <span className={cn("absolute inset-x-1 bottom-0 h-1/2 rounded-full", ground)} />
              <span className="absolute inset-0 rounded-[13px_13px_15px_15px/20px_20px_15px_15px] bg-(--cap) shadow-[inset_-4px_-3px_0_var(--dim),inset_0_1px_0_var(--rim),0_3px_0_var(--wall)]" />
              <span className="absolute inset-x-[1px] top-[17px] h-[2.5px] bg-(--wall)" />
              <span className="absolute inset-x-[1px] top-[23px] h-[2.5px] bg-(--wall)" />
            </span>
          </span>
          <span className="sr-only">{children}</span>
        </button>
        {/* The line of the keyboard begins under the box, which would cover its top. */}
        <span
          aria-hidden
          className="pointer-events-none absolute top-[64px] left-[14px] z-1 h-[102px] w-11 rounded-[10px] peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-ring"
        />
      </span>
      <span
        aria-hidden
        className={cn(
          "flex min-w-0 flex-col gap-0.5",
          words === "under" ? "text-center" : "pt-2.5",
        )}
      >
        <span className="text-sm font-bold">{children}</span>
        <Turn on={said} way="fade" className="text-xs text-foreground/75">
          {said}
        </Turn>
      </span>
      <span role="status" className="sr-only">
        {busy ? "On its way" : ""}
      </span>
    </div>
  );
}
