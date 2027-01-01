"use client";
import { Switch } from "@base-ui/react/switch";
import { cn } from "cn";
import * as React from "react";
import { useFeel } from "@/registry/paradise/lib/click-sound";
import { useDrag } from "@/registry/paradise/lib/drag";
import { Turn } from "@/registry/paradise/lib/motion";
import { hand, housing, paint, plate, ring, slot, TONE } from "@/registry/paradise/lib/paint";
import { useSpring } from "@/registry/paradise/lib/spring";

export type Breaker = {
  id: string;
  label: string;
  /** What it feeds, or what it does. */
  note?: string;
  on: boolean;
  /** It threw itself: why, in a few words. The handle hangs in the middle until somebody resets it. */
  tripped?: string;
  disabled?: boolean;
};
const THROW = { stiffness: 900, damping: 48 };
const HELD = { stiffness: 1600, damping: 70 };
const WAY = 30;

function Handle({
  on,
  tripped,
  live,
  big,
  disabled,
  labelledby,
  describedby,
  onThrow,
}: {
  on: boolean;
  tripped: boolean;
  live: boolean;
  big?: boolean;
  disabled?: boolean;
  labelledby: string;
  describedby?: string;
  onThrow: (on: boolean) => void;
}) {
  const rest = tripped ? 0.5 : on ? 1 : 0;
  const lever = React.useRef<HTMLSpanElement>(null);
  const play = useFeel();
  const go = useSpring(rest, THROW, (at) => {
    // Thrown over its middle: it stands up there and lies down at both ends.
    const t = at * 2 - 1;
    if (lever.current)
      lever.current.style.transform = `translate3d(${(at * WAY).toFixed(2)}px, ${(-(1 - t * t) * 2.5).toFixed(2)}px, 0) scaleX(${(1 - (1 - t * t) * 0.14).toFixed(3)})`;
  });
  const was = React.useRef(tripped);
  React.useEffect(() => {
    if (tripped && !was.current) play("trip");
    was.current = tripped;
    go.to(rest, { set: THROW });
  }, [rest, tripped, go, play]);
  const flip = (to: boolean) => {
    // A tripped one has to go back to 0 first. One hand does both, and it is heard twice.
    if (tripped) go.to(1, { set: THROW, kick: -20 });
    else go.to(to ? 1 : 0, { set: THROW });
    play(to ? (big ? "lever" : "latch") : big ? "trip" : "release", { at: big ? 0.25 : 0.4 });
    onThrow(to);
  };
  const from = React.useRef(0);
  const drag = useDrag({
    disabled,
    start: () => {
      from.current = go.target;
    },
    move: ({ dx, moved }) =>
      moved && go.to(Math.max(0, Math.min(1, from.current + dx / WAY)), { set: HELD }),
    end: ({ moved }) => {
      if (!moved) return;
      const to = go.target > 0.5;
      if (to === on && !tripped) go.to(rest, { set: THROW });
      else flip(to);
    },
  });
  return (
    <Switch.Root
      aria-labelledby={labelledby}
      aria-describedby={describedby}
      checked={on && !tripped}
      disabled={disabled}
      onCheckedChange={flip}
      {...drag}
      className={cn(
        ring,
        hand,
        slot,
        "relative block h-11 w-[74px] shrink-0 cursor-pointer touch-pan-y rounded-[max(3px,min(var(--r-control)*0.7,8px))] data-disabled:cursor-not-allowed",
      )}
    >
      <span
        aria-hidden
        className={cn(
          "absolute top-1/2 left-[11px] h-3 w-[3px] -translate-y-1/2 rounded-full transition-colors duration-(--m-fast) motion-reduce:transition-none",
          on && live && !tripped ? "bg-[#6fd394]" : "bg-(--on-slot)/70",
        )}
      />
      <span
        aria-hidden
        className={cn(
          "absolute top-1/2 right-[8px] size-2.5 -translate-y-1/2 rounded-full border-2 transition-colors duration-(--m-fast)",
          tripped ? "border-[#ff9a4d]" : "border-(--on-slot)/70",
        )}
      />
      <span
        ref={lever}
        aria-hidden
        className={cn(
          TONE[big ? "red" : tripped ? "yellow" : "ink"],
          paint,
          "absolute top-[5px] left-[5px] block h-[30px] w-[34px] rounded-[5px] bg-(--cap) transition-[background-color,box-shadow] duration-(--m-fast) shadow-[inset_0_1px_0_var(--rim),0_4px_0_var(--wall),0_6px_6px_rgb(0_0_0/0.45)] will-change-transform",
        )}
      >
        <span className="absolute inset-y-[6px] left-[9px] w-[3px] rounded-full bg-(--wall)" />
        <span className="absolute inset-y-[6px] right-[9px] w-[3px] rounded-full bg-(--wall)" />
      </span>
    </Switch.Root>
  );
}

/**
 * Settings that are on or off, as a panel of breakers. One main breaker over all of them: off, the rest keep their place and
 * lose their light. A service that failed stands tripped in the middle and says why, until it is reset.
 */
export function BreakerPanel({
  label,
  breakers,
  onChange,
  main: givenMain,
  onMainChange,
  mainLabel = "Everything",
  mainNote,
  disabled = false,
  className,
}: {
  label: string;
  breakers: readonly Breaker[];
  /** Called when one is thrown or reset. */
  onChange: (id: string, on: boolean) => void;
  /** Leave it away for a panel without a main breaker. */
  main?: boolean;
  onMainChange?: (on: boolean) => void;
  mainLabel?: string;
  mainNote?: string;
  disabled?: boolean;
  className?: string;
}) {
  const id = React.useId();
  const live = givenMain ?? true;
  return (
    <div
      role="group"
      aria-label={label}
      data-slot="breaker-panel"
      data-feel=""
      className={cn(
        housing,
        plate,
        "w-full max-w-md rounded-[max(4px,min(var(--r-control)*1.2,14px))] p-2.5",
        disabled && "opacity-50",
        className,
      )}
    >
      {givenMain !== undefined && (
        <div className="mb-2 flex items-center gap-3.5 px-2 py-1.5">
          <Handle
            big
            on={givenMain}
            live
            tripped={false}
            disabled={disabled}
            labelledby={`${id}-m`}
            onThrow={(on) => onMainChange?.(on)}
          />
          <span className="flex min-w-0 flex-col">
            <span id={`${id}-m`} className="text-sm font-extrabold">
              {mainLabel}
            </span>
            {mainNote && <span className="truncate text-xs text-foreground/75">{mainNote}</span>}
          </span>
        </div>
      )}
      <ul className="m-0 flex list-none flex-col gap-[3px] p-0">
        {breakers.map((b, i) => (
          <li
            key={b.id}
            className={cn(
              "flex min-h-[66px] items-center gap-3.5 bg-card px-2 py-2 text-card-foreground first:rounded-t-[max(3px,min(var(--r-control)*0.8,9px))] last:rounded-b-[max(3px,min(var(--r-control)*0.8,9px))]",
            )}
          >
            <Handle
              on={b.on}
              live={live}
              tripped={Boolean(b.tripped)}
              disabled={disabled || b.disabled}
              labelledby={`${id}-${i}`}
              describedby={b.tripped || b.note ? `${id}-${i}-n` : undefined}
              onThrow={(on) => onChange(b.id, on)}
            />
            <span
              className={cn(
                "flex min-w-0 flex-1 flex-col transition-opacity duration-(--m-fast)",
                !live && "opacity-80",
              )}
            >
              <span id={`${id}-${i}`} className="truncate text-sm font-bold">
                {b.label}
              </span>
              {(b.tripped || b.note) && (
                <Turn
                  id={`${id}-${i}-n`}
                  on={b.tripped}
                  way="fade"
                  className={cn(
                    "text-xs",
                    // Why it stopped must be readable in full
                    b.tripped
                      ? "leading-[1.2] font-semibold text-warning"
                      : "truncate text-muted-foreground",
                  )}
                >
                  {b.tripped ? `Stopped: ${b.tripped}` : b.note}
                </Turn>
              )}
            </span>
            {/* The lamp */}
            <span
              aria-hidden
              className={cn(
                "mr-1.5 size-2.5 shrink-0 rounded-full shadow-[inset_0_1px_1px_rgb(0_0_0/0.3)] transition-colors duration-(--m-fast) motion-reduce:transition-none",
                b.tripped ? "bg-[#e8791f]" : b.on && live ? "bg-[#3fae6c]" : "bg-(--tray)",
              )}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
