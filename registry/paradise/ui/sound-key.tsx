"use client";
import { IconVolume, IconVolumeOff } from "@tabler/icons-react";
import { cn } from "cn";
import * as React from "react";
import { useFeel, type Volume } from "@/registry/paradise/lib/click-sound";
import { Turn } from "@/registry/paradise/lib/motion";
import { hand, housing, plate, ring, slot } from "@/registry/paradise/lib/paint";
import { PushButton } from "@/registry/paradise/ui/push-button";

const STEPS = [
  { volume: "low", label: "Low", height: "h-3" },
  { volume: "normal", label: "Normal", height: "h-5" },
  { volume: "loud", label: "Loud", height: "h-7" },
] as const satisfies readonly { volume: Volume; label: string; height: string }[];

/**
 * The sound of the controls: one key turns it on and off, three bars set how loud. Put it once inside a FeelProvider. The
 * provider keeps the choice.
 */
export function SoundKey({
  label = "Click sounds",
  words = true,
  className,
}: {
  label?: string;
  /** Say "Sound on" beside it. */ words?: boolean;
  className?: string;
}) {
  const { volume, setVolume, toggle } = useFeel();
  const play = useFeel();
  const on = volume !== "off";
  // The first sound comes from the new volume, so it is played after the change has arrived.
  const ask = React.useRef(false);
  React.useEffect(() => {
    if (!ask.current) return;
    ask.current = false;
    play("latch");
  }, [play]);
  const at = STEPS.findIndex((s) => s.volume === volume);
  const group = React.useRef<HTMLSpanElement>(null);
  return (
    <div
      data-slot="sound-key"
      data-feel=""
      role="group"
      aria-label={label}
      className={cn(
        housing,
        plate,
        "inline-flex items-center gap-3 rounded-[max(4px,min(var(--r-control)*1.2,14px))] py-2 pr-3.5 pl-2",
        className,
      )}
    >
      <PushButton
        size="sm"
        tone={on ? "teal" : "cream"}
        aria-pressed={on}
        onClick={() => {
          ask.current = !on;
          toggle();
        }}
      >
        <Turn on={on} way="pop" className="flex">
          {on ? (
            <IconVolume aria-hidden stroke={2.4} />
          ) : (
            <IconVolumeOff aria-hidden stroke={2.4} />
          )}
        </Turn>
        <Turn on={on} way="fade" className={cn(words ? "min-w-[4.6em] text-left" : "sr-only")}>
          {on ? "Sound on" : "Turn sound on"}
        </Turn>
      </PushButton>
      <span
        ref={group}
        role="radiogroup"
        aria-label="How loud"
        className="flex h-9 items-end gap-1"
      >
        {STEPS.map((s, i) => (
          <button
            key={s.volume}
            type="button"
            role="radio"
            aria-checked={i === at}
            aria-label={s.label}
            title={s.label}
            tabIndex={i === (at < 0 ? 1 : at) ? 0 : -1}
            onClick={() => {
              ask.current = i !== at;
              setVolume(s.volume);
              if (i === at) play("latch");
            }}
            onKeyDown={(e) => {
              const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
              const next = by && STEPS[(at < 0 ? 1 : at) + by];
              if (!next) return;
              e.preventDefault();
              ask.current = true;
              setVolume(next.volume);
              group.current
                ?.querySelectorAll<HTMLElement>("button")
                [(at < 0 ? 1 : at) + by]?.focus();
            }}
            className={cn(
              ring,
              hand,
              "relative flex h-9 w-4 cursor-pointer items-end focus-visible:z-1 rounded-[4px] pointer-coarse:w-9 pointer-coarse:justify-center pointer-coarse:after:absolute pointer-coarse:after:-inset-y-1 pointer-coarse:after:inset-x-0",
            )}
          >
            <span className={cn(slot, "relative w-3.5 overflow-hidden rounded-[3px]", s.height)}>
              <span
                className={cn(
                  "absolute inset-[2px] rounded-[2px] bg-[#58c08a] transition-opacity duration-(--m-fast) motion-reduce:transition-none",
                  i <= at ? "opacity-100" : "opacity-0",
                )}
              />
            </span>
          </button>
        ))}
      </span>
    </div>
  );
}
