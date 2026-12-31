"use client";
import { IconChevronUp } from "@tabler/icons-react";
import { cn } from "cn";
import * as React from "react";
import { useFeel } from "@/registry/paradise/lib/click-sound";
import { useDrag } from "@/registry/paradise/lib/drag";
import { hand, housing, paint, plate, ring, slot, TONE } from "@/registry/paradise/lib/paint";
import { useSpring } from "@/registry/paradise/lib/spring";
import { PushButton } from "@/registry/paradise/ui/push-button";

const RIB = "h-[3px] rounded-full bg-(--foot)";
const PIN =
  "h-full w-9 rounded-[3px] bg-[#6d7078] shadow-[inset_0_-3px_0_#52555c,0_2px_2px_rgb(0_0_0/0.25)]";

/** The hatched edge says that this one is different. */
const HATCH = "repeating-linear-gradient(-45deg, #d9a900 0 7px, #26241f 7px 14px)";
const OPEN = 118;
const LIFT = { stiffness: 230, damping: 19 };
const DROP = { stiffness: 420, damping: 24 };

/**
 * A button under a hinged cover, for what cannot be taken back. Lift the cover, then press. It falls shut by itself when
 * nobody is at it any more, and Esc shuts it at once.
 */
export function GuardButton({
  children,
  onConfirm,
  cover = "Lift to unlock",
  done = "Done",
  wait = 5000,
  disabled = false,
  className,
}: {
  /** What the button does, in words. */
  children: string;
  /** Give a promise and the button stays down until it is through. */
  onConfirm: () => void | Promise<unknown>;
  /** What stands on the cover. */
  cover?: string;
  done?: string;
  /** Milliseconds the cover stays up after the hand and the focus are gone. */
  wait?: number;
  disabled?: boolean;
  className?: string;
}) {
  const [open, setOpen] = React.useState(false);
  const [said, setSaid] = React.useState("");
  const lid = React.useRef<HTMLButtonElement>(null);
  const face = React.useRef<HTMLSpanElement>(null);
  const inside = React.useRef<HTMLSpanElement>(null);
  const shadow = React.useRef<HTMLSpanElement>(null);
  const shut = React.useRef(0);
  const play = useFeel();
  const hinge = useSpring(0, LIFT, (deg) => {
    // It cannot go through the plate: it bounces off it.
    const a = Math.abs(deg);
    if (lid.current) lid.current.style.transform = `perspective(620px) rotateX(${a.toFixed(2)}deg)`;
    const back = a > 90;
    if (face.current) face.current.style.opacity = back ? "0" : "1";
    if (inside.current) inside.current.style.opacity = back ? "1" : "0";
    if (shadow.current) {
      shadow.current.style.opacity = Math.max(0, 1 - a / 80).toFixed(3);
      shadow.current.style.transform = `scaleY(${Math.max(0.05, Math.cos((Math.min(a, 88) * Math.PI) / 180)).toFixed(3)})`;
    }
  });
  const turn = (to: boolean) => {
    clearTimeout(shut.current);
    setOpen(to);
    hinge.to(to ? OPEN : 0, { set: to ? LIFT : DROP });
    if (to !== open) play(to ? "latch" : "trip", { at: 0.35 });
  };
  const later = (ms = wait) => {
    clearTimeout(shut.current);
    if (open) shut.current = window.setTimeout(() => turn(false), ms);
  };
  React.useEffect(() => () => clearTimeout(shut.current), []);
  const drag = useDrag({
    disabled: disabled || open,
    move: ({ dy, moved }) =>
      moved &&
      hinge.to(Math.max(0, Math.min(OPEN, -dy * 1.7)), { set: { stiffness: 900, damping: 45 } }),
    end: ({ moved, vy }) => moved && turn(hinge.target - vy * 0.08 > 48),
  });
  const inBox = (e: { currentTarget: Element; relatedTarget: EventTarget | null }) =>
    e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget);
  return (
    <div
      data-slot="guard-button"
      data-feel=""
      data-open={open || undefined}
      onPointerEnter={() => clearTimeout(shut.current)}
      onPointerLeave={() =>
        !lid.current?.parentElement?.contains(document.activeElement) && later()
      }
      onFocus={() => clearTimeout(shut.current)}
      onBlur={(e) => !inBox(e) && later()}
      onKeyDown={(e) => {
        if (e.key !== "Escape" || !open) return;
        e.stopPropagation();
        lid.current?.focus();
        turn(false);
      }}
      className={cn(housing, "relative inline-block pt-8", disabled && "opacity-50", className)}
    >
      <div className={cn(plate, "relative rounded-[max(4px,min(var(--r-control)*1.2,14px))] p-3")}>
        <div
          className={cn(
            slot,
            "relative rounded-[max(3px,min(var(--r-control)*0.8,8px))] px-3 pt-2.5 pb-3",
          )}
          inert={!open}
        >
          <PushButton
            tone="red"
            className="block w-full min-w-48"
            onClick={() => {
              const work = onConfirm();
              const end = () => {
                setSaid(done);
                later(1500);
              };
              if (work instanceof Promise) return work.then(end);
              end();
              return Promise.resolve();
            }}
          >
            {children}
          </PushButton>
        </div>
        <span
          ref={shadow}
          aria-hidden
          className="pointer-events-none absolute inset-x-2 top-2 bottom-0 origin-top rounded-[10px] shadow-[0_6px_12px_rgb(0_0_0/0.4)]"
        />
        <button
          ref={lid}
          type="button"
          aria-expanded={open}
          disabled={disabled}
          onClick={() => turn(!open)}
          {...drag}
          className={cn(
            TONE.ink,
            paint,
            ring,
            hand,
            "absolute inset-x-[7px] top-[5px] bottom-[7px] origin-top cursor-grab touch-none text-(--on) will-change-transform active:cursor-grabbing disabled:cursor-not-allowed",
          )}
        >
          <span
            ref={face}
            className="absolute inset-0 flex items-center justify-center overflow-hidden pt-3 rounded-[max(3px,min(var(--r-control),10px))] bg-(--cap) shadow-[inset_0_1px_0_var(--rim),0_5px_0_var(--wall)]"
          >
            <span
              aria-hidden
              className="absolute inset-x-0 bottom-0 h-[9px] rounded-b-[inherit] opacity-95"
              style={{ backgroundImage: HATCH }}
            />
            <span className="px-4 pb-1.5 text-center text-sm leading-tight font-extrabold">
              {children}
            </span>
            <span className="absolute inset-x-0 top-1.5 flex items-center justify-center gap-1 text-[11px] leading-none font-semibold opacity-85">
              <IconChevronUp aria-hidden className="size-3" stroke={3} />
              {cover}
            </span>
          </span>
          {/* What is seen of it when it stands open: the ribbed inside, upside down */}
          <span
            ref={inside}
            aria-hidden
            className="absolute inset-0 flex flex-col justify-evenly rounded-[max(3px,min(var(--r-control),10px))] bg-(--wall) px-3 opacity-0"
          >
            <span className={RIB} />
            <span className={RIB} />
            <span className={RIB} />
          </span>
        </button>
        {/* The hinge */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-5 -top-[3px] flex h-[11px] justify-between"
        >
          <span className={PIN} />
          <span className={PIN} />
        </span>
      </div>
      <span role="status" className="sr-only">
        {said || (open ? "The cover is open." : "")}
      </span>
    </div>
  );
}
