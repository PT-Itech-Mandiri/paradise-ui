"use client";
import { IconArrowDown, IconCheck } from "@tabler/icons-react";
import { cn } from "cn";
import * as React from "react";
import { useFeel } from "@/registry/paradise/lib/click-sound";
import { useDrag } from "@/registry/paradise/lib/drag";
import { play as move } from "@/registry/paradise/lib/motion";
import { hand, ring } from "@/registry/paradise/lib/paint";
import { calm, useSpring } from "@/registry/paradise/lib/spring";

const STUB = 76;
/** Holes along the line. The paper between them gives way one after the other. */
const HOLES = "radial-gradient(circle at 6px 0, transparent 3.2px, #000 3.7px)";
const ragged = (seed: number, up: boolean) => {
  // Torn paper: the same small teeth every time, so both edges fit each other.
  const pts = Array.from(
    { length: 41 },
    (_, i) => `${i * 2.5}% ${(((i * 37 + seed) % 7) / 7) * 4 + (i % 2) * 2.5}px`,
  );
  return up ? `polygon(${pts.join(",")}, 100% 100%, 0 100%)` : undefined;
};

/**
 * A slip with a stub to tear off: what is about to be sent, read once more, and then off it goes. Pull the stub down and it
 * rips along the holes from one side. A click or Enter tears it too.
 */
export function TearTicket({
  children,
  action,
  hint = "Tear off to send",
  done = "Sent",
  onTear,
  resetAfter = 0,
  defaultTorn = false,
  disabled = false,
  className,
}: {
  /** What is on the slip. */
  children: React.ReactNode;
  /** What tearing does, on the stub. */
  action: string;
  hint?: string;
  done?: string;
  onTear: () => void;
  /** Milliseconds until a new stub comes, 0 for never. */
  resetAfter?: number;
  /** It went before: the slip lies there without its stub. */
  defaultTorn?: boolean;
  disabled?: boolean;
  className?: string;
}) {
  const [torn, setTorn] = React.useState(defaultTorn);
  const stub = React.useRef<HTMLButtonElement>(null);
  const shade = React.useRef<HTMLSpanElement>(null);
  const crackle = React.useRef(0);
  const later = React.useRef(0);
  const play = useFeel();
  // 0 whole, 1 hanging by the last hole, and from 1 to 2 it falls.
  const rip = useSpring(defaultTorn ? 2 : 0, { stiffness: 300, damping: 24 }, (at) => {
    const s = stub.current;
    if (!s) return;
    const [r, f] = [Math.max(-0.03, Math.min(1, at)), Math.max(0, at - 1)];
    s.style.transform = `translate3d(${(f * 34).toFixed(2)}px, ${(r * 5 + f * f * 210).toFixed(2)}px, 0) rotate(${(r * 13 + f * 26).toFixed(2)}deg)`;
    s.style.opacity = Math.max(0, 1 - Math.max(0, f - 0.35) * 1.9).toFixed(3);
    if (shade.current) shade.current.style.opacity = Math.min(1, r * 1.4).toFixed(3);
    const n = Math.floor(r * 7);
    if (n > crackle.current && at < 1) play("notch", { at: 0.75, loud: 0.45 });
    crackle.current = n;
  });
  React.useEffect(() => () => clearTimeout(later.current), []);
  const tear = () => {
    if (torn || disabled) return;
    setTorn(true);
    play("tear");
    rip.to(2, { set: { stiffness: 62, damping: 13 } });
    onTear();
    if (resetAfter <= 0) return;
    later.current = window.setTimeout(() => {
      setTorn(false);
      crackle.current = 0;
      rip.to(0, { now: true });
      if (stub.current && !calm())
        move(
          stub.current,
          [{ transform: `translateY(-${STUB}px)` }, { transform: "none" }],
          "--m-box",
        );
      play("paper");
    }, resetAfter);
  };
  const drag = useDrag({
    disabled: disabled || torn,
    move: ({ dx, dy, moved }) =>
      moved &&
      rip.to(Math.max(0, Math.min(0.98, (dy + Math.abs(dx) * 0.4) / 74)), {
        set: { stiffness: 900, damping: 50 },
      }),
    end: ({ moved, vy }) => {
      if (!moved) return;
      if (rip.target + vy * 0.00035 > 0.62) tear();
      else rip.to(0, { set: { stiffness: 260, damping: 15 } });
    },
  });
  return (
    <div
      data-slot="tear-ticket"
      data-feel=""
      data-torn={torn || undefined}
      className={cn("relative w-full max-w-xs", className)}
    >
      <div
        className="relative bg-card px-5 pt-5 pb-5 text-card-foreground shadow-[0_1px_3px_rgb(0_0_0/0.2),0_6px_14px_rgb(0_0_0/0.1)] dark:shadow-[0_1px_3px_rgb(0_0_0/0.6)]"
        style={{ borderRadius: "4px 4px 0 0" }}
      >
        {children}
        <span
          aria-hidden
          className={cn(
            "absolute right-4 bottom-4 flex -rotate-8 items-center gap-1 rounded-[5px] border-[2.5px] border-success px-2 py-0.5 text-sm font-extrabold text-success transition-[opacity,scale] duration-(--m-fast) ease-[cubic-bezier(0.2,1.3,0.4,1)] motion-reduce:transition-none",
            !torn && "scale-150 opacity-0",
          )}
        >
          <IconCheck className="size-4" stroke={3} />
          {done}
        </span>
      </div>
      <div className="relative" style={{ height: STUB }}>
        <button
          ref={stub}
          type="button"
          disabled={disabled}
          inert={torn}
          onClick={tear}
          {...drag}
          className={cn(
            ring,
            hand,
            "absolute inset-0 flex w-full origin-top-left cursor-grab touch-none items-center justify-between gap-3 text-left text-card-foreground will-change-transform active:cursor-grabbing disabled:cursor-not-allowed",
          )}
        >
          <span
            aria-hidden
            className="absolute inset-0 bg-card"
            style={
              torn
                ? { clipPath: ragged(3, true) }
                : {
                    maskImage: HOLES,
                    maskSize: "12px 100%",
                    WebkitMaskImage: HOLES,
                    WebkitMaskSize: "12px 100%",
                  }
            }
          />
          <span
            ref={shade}
            aria-hidden
            className="absolute inset-x-0 top-0 h-3 bg-[linear-gradient(rgb(0_0_0/0.14),transparent)] opacity-0"
          />
          <span
            className={cn("relative flex flex-col gap-0.5 pt-1.5 pl-5", disabled && "opacity-55")}
          >
            <span className="text-base font-extrabold">{action}</span>
            <span className="text-xs font-medium text-muted-foreground">{hint}</span>
          </span>
          <span
            aria-hidden
            className={cn(
              "relative mt-1.5 mr-5 flex size-9 items-center justify-center rounded-full border-2 border-input",
              disabled && "opacity-40",
            )}
          >
            <IconArrowDown className="size-5" stroke={2.4} />
          </span>
        </button>
      </div>
      <span role="status" className="sr-only">
        {torn ? done : ""}
      </span>
    </div>
  );
}
