"use client";
import { Switch } from "@base-ui/react/switch";
import { cn } from "cn";
import * as React from "react";
import { useFeel } from "@/registry/paradise/lib/click-sound";
import { useDrag, useValue } from "@/registry/paradise/lib/drag";
import { hand, housing, paint, ring, TONE, type Tone } from "@/registry/paradise/lib/paint";
import { calm, useSpring } from "@/registry/paradise/lib/spring";

/** Both words lie on each other, so the longer one keeps the room. */
const HINT = "col-start-1 row-start-1 text-center transition-opacity duration-(--m-fast)";

const TURN = { stiffness: 300, damping: 21 };
const HELD = { stiffness: 1500, damping: 70 };
const round = (a: number, b: number) => ((b - a + 540) % 360) - 180;

/**
 * A quarter-turn valve in a pipe, for what runs until somebody stops it. The lever along the pipe means open, across it
 * means shut, as on every real one, and the glass on the right shows whether something flows. Turn it or tap it.
 */
export function BallValve({
  label,
  hint = ["Shut", "Open"],
  checked: given,
  defaultChecked = false,
  onCheckedChange,
  tone = "yellow",
  disabled = false,
  className,
}: {
  label: string;
  /** What it says beside the pipe when it is shut and when it is open. */
  hint?: readonly [string, string];
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (open: boolean) => void;
  tone?: Tone;
  disabled?: boolean;
  className?: string;
}) {
  const id = React.useId();
  const [open, set] = useValue(given, defaultChecked, onCheckedChange);
  const lever = React.useRef<SVGGElement>(null);
  const shadow = React.useRef<SVGGElement>(null);
  const flow = React.useRef<SVGGElement>(null);
  const waves = React.useRef<SVGGElement>(null);
  const play = useFeel();
  /** 0 across the pipe, 1 along it. */
  const turn = useSpring(open ? 1 : 0, TURN, (at) => {
    const deg = -90 + at * 90;
    if (lever.current) lever.current.style.transform = `rotate(${deg.toFixed(2)}deg)`;
    if (shadow.current)
      shadow.current.style.transform = `translate(3px, 8px) rotate(${deg.toFixed(2)}deg)`;
    if (flow.current)
      flow.current.style.opacity = Math.max(0, Math.min(1, at * 1.4 - 0.25)).toFixed(3);
  });
  React.useEffect(() => turn.to(open ? 1 : 0, { set: TURN }), [open, turn]);
  React.useEffect(() => {
    if (!open || calm()) return;
    const run = waves.current?.animate?.(
      [{ transform: "translateX(0)" }, { transform: "translateX(24px)" }],
      { duration: 700, iterations: Number.POSITIVE_INFINITY },
    );
    run?.finished?.catch(() => undefined);
    return () => run?.cancel();
  }, [open]);
  const flip = (to: boolean) => {
    if (set(to)) play(to ? "release" : "lever", { at: to ? 0.2 : 0.4 });
    turn.to(to ? 1 : 0, { set: TURN });
  };
  const from = React.useRef({ last: 0, deg: 0 });
  const finger = (d: { x: number; y: number }) => (Math.atan2(d.y, d.x + 24) * 180) / Math.PI;
  const drag = useDrag({
    disabled,
    start: (d) => {
      from.current = { last: finger(d), deg: turn.at * 90 };
    },
    move: (d) => {
      if (!d.moved) return;
      const f = finger(d);
      from.current.deg += round(from.current.last, f);
      from.current.last = f;
      turn.to(Math.max(-0.04, Math.min(1.04, from.current.deg / 90)), { set: HELD });
    },
    end: ({ moved }) => moved && flip(turn.target > 0.5),
  });
  return (
    <div
      data-slot="ball-valve"
      data-feel=""
      className={cn(
        housing,
        "inline-flex flex-col items-center gap-1",
        disabled && "opacity-50",
        className,
      )}
    >
      <Switch.Root
        id={id}
        aria-labelledby={`${id}-l`}
        checked={open}
        disabled={disabled}
        onCheckedChange={flip}
        {...drag}
        className={cn(
          TONE[tone],
          paint,
          ring,
          hand,
          "block h-40 w-64 cursor-grab touch-none rounded-[14px] focus-visible:outline-offset-0 active:cursor-grabbing data-disabled:cursor-not-allowed",
        )}
      >
        <svg viewBox="-104 -84 256 160" aria-hidden className="size-full overflow-visible">
          <ellipse cx={24} cy={35} rx={118} ry={6} fill="#000" opacity={0.14} />
          {/* The pipe: a lit half and a shaded half, no line of light on it */}
          <rect
            x={-100}
            y={-19}
            width={248}
            height={38}
            className="fill-[#9097a0] dark:fill-[#737981]"
          />
          <rect x={-100} y={5} width={248} height={14} fill="#000" opacity={0.2} />
          {/* The glass, with what flows in it */}
          <rect x={74} y={-12} width={52} height={24} rx={5} fill="#25282d" />
          <clipPath id={`${id}-c`}>
            <rect x={76} y={-10} width={48} height={20} rx={3.5} />
          </clipPath>
          <g clipPath={`url(#${id}-c)`}>
            <g ref={flow}>
              <rect x={76} y={-10} width={48} height={20} fill="#2f8f8a" />
              <g ref={waves} fill="#1f6a67">
                {[-1, 0, 1, 2].map((i) => (
                  <path key={i} d={`M${76 + i * 24} -10h9l7 10l-7 10h-9l7 -10z`} />
                ))}
              </g>
            </g>
          </g>
          {/* Flanges with their bolts */}
          {[-74, 50].map((x) => (
            <g key={x}>
              {[-26, 19].map((y) => (
                <rect key={y} x={x - 4} y={y} width={18} height={7} rx={1.5} fill="#4b4f57" />
              ))}
              <rect
                x={x}
                y={-31}
                width={10}
                height={62}
                rx={2}
                className="fill-[#a3a9b1] dark:fill-[#858b94]"
              />
              <rect x={x} y={8} width={10} height={23} rx={2} fill="#000" opacity={0.2} />
            </g>
          ))}
          <rect
            x={-64}
            y={-27}
            width={114}
            height={54}
            rx={9}
            className="fill-[#7c828b] dark:fill-[#646a73]"
          />
          <rect x={-64} y={9} width={114} height={18} rx={9} fill="#000" opacity={0.18} />
          <circle cx={-7} r={31} className="fill-[#8a9099] dark:fill-[#70767f]" />
          <circle cx={-7} r={24} className="fill-[#6b7179] dark:fill-[#555b63]" />
          <g transform="translate(-7 0)">
            <g ref={shadow} opacity={0.24}>
              <path
                d="M-15 -11h40l12 2h58a9 9 0 0 1 0 18h-58l-12 2h-40a11 11 0 0 1 0 -22z"
                fill="#000"
              />
            </g>
            <g ref={lever}>
              {/* Its side hangs below it whichever way it points: the side turns with it, moved down on the page. */}
              <path d="M-15 -11h40l12 2h12v18h-12l-12 2h-40a11 11 0 0 1 0 -22z" fill="#5b6068" />
              <path
                d="M-15 -11h40l12 2h12v14h-12l-12 2h-40a11 11 0 0 1 -11 -9a11 11 0 0 1 11 -9z"
                className="fill-[#aab0b8] dark:fill-[#8c929b]"
              />
              <rect x={42} y={-10.5} width={60} height={21} rx={8} className="fill-(--wall)" />
              <rect x={42} y={-10.5} width={60} height={17} rx={8} className="fill-(--cap)" />
              {[58, 67, 76, 85].map((x) => (
                <rect
                  key={x}
                  x={x}
                  y={-7}
                  width={2.6}
                  height={10}
                  rx={1.3}
                  className="fill-(--wall)"
                />
              ))}
            </g>
            <path d="M-9.5 0L-4.75 -8.2h9.5L9.5 0L4.75 8.2h-9.5z" fill="#4b4f57" />
            <circle r={4} fill="#6b7179" />
          </g>
        </svg>
      </Switch.Root>
      <label
        id={`${id}-l`}
        htmlFor={id}
        className="flex cursor-pointer flex-col items-center text-center select-none"
      >
        <span className="text-sm font-bold">{label}</span>
      </label>
      <span aria-hidden className="grid text-xs font-semibold text-foreground/75">
        <span className={cn(HINT, open && "opacity-0")}>{hint[0]}</span>
        <span className={cn(HINT, !open && "opacity-0")}>{hint[1]}</span>
      </span>
    </div>
  );
}
