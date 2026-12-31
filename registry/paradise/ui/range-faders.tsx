"use client";
import { Slider } from "@base-ui/react/slider";
import { cn } from "cn";
import * as React from "react";
import { useFeel } from "@/registry/paradise/lib/click-sound";
import { useValue } from "@/registry/paradise/lib/drag";
import { cap, housing, paint, plate, slot, TONE, type Tone } from "@/registry/paradise/lib/paint";
import { SPRINGS, useSpring } from "@/registry/paradise/lib/spring";

type Pair = readonly [number, number];
const CAP = 34;

/** A cap in the slot. The part under the finger belongs to Base UI and jumps to its value; this one follows on a spring. */
function Cap({ share, down, tone }: { share: number; down: boolean; tone: Tone }) {
  const rail = React.useRef<HTMLSpanElement>(null);
  const body = React.useRef<HTMLSpanElement>(null);
  const now = React.useRef({ lean: 0, in: 0 });
  const draw = () => {
    if (body.current)
      body.current.style.transform = `translate3d(0, ${(now.current.in * 3).toFixed(2)}px, 0) rotate(${now.current.lean.toFixed(2)}deg)`;
  };
  const place = useSpring(share, SPRINGS.follow, (at, speed) => {
    if (rail.current) rail.current.style.transform = `translate3d(${(at * 100).toFixed(3)}%, 0, 0)`;
    now.current.lean = Math.max(-6, Math.min(6, speed * 2.2));
    draw();
  });
  const press = useSpring(0, SPRINGS.press, (at) => {
    now.current.in = at;
    draw();
  });
  React.useEffect(() => place.to(share), [share, place]);
  React.useEffect(
    () => press.to(down ? 1 : 0, { set: down ? SPRINGS.press : SPRINGS.pop }),
    [down, press],
  );
  return (
    <span ref={rail} className="absolute inset-y-0 left-0" style={{ right: CAP }}>
      <span
        ref={body}
        className={cn(
          TONE[tone],
          paint,
          cap,
          "absolute top-1/2 left-0 -mt-[25px] flex h-[46px] origin-[50%_85%] items-center justify-center rounded-[max(3px,min(var(--r-control)*0.9,9px))] [--depth:5px]",
        )}
        style={{ width: CAP }}
      >
        {/* The line that points at the scale */}
        <span className="absolute inset-y-[7px] left-1/2 -ml-px w-[2px] rounded-full bg-(--on) opacity-85" />
        <span className="absolute inset-y-[12px] left-[6px] w-[3px] rounded-full bg-(--wall)" />
        <span className="absolute inset-y-[12px] right-[6px] w-[3px] rounded-full bg-(--wall)" />
      </span>
    </span>
  );
}

/**
 * From and to, as two faders in one slot. They cannot pass each other: one pushes the other along. With `counts` the bars
 * above show how much lies in each step, and what is inside the range is darker.
 */
export function RangeFaders({
  label,
  value: given,
  defaultValue,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  counts,
  format = String,
  names = ["From", "To"],
  tone = "navy",
  disabled = false,
  className,
}: {
  label: string;
  value?: Pair;
  defaultValue?: Pair;
  onValueChange?: (value: Pair) => void;
  min?: number;
  max?: number;
  step?: number;
  /** One number for each step, from least to most. */
  counts?: readonly number[];
  format?: (value: number) => string;
  names?: readonly [string, string];
  tone?: Tone;
  disabled?: boolean;
  className?: string;
}) {
  const [value, set] = useValue<Pair>(given, defaultValue ?? [min, max], onValueChange);
  const [held, setHeld] = React.useState(-1);
  const play = useFeel();
  const share = (n: number) => (n - min) / (max - min || 1);
  const band = React.useRef<HTMLSpanElement>(null);
  const ends = React.useRef({ a: 0, b: 1 });
  const draw = () => {
    const { a, b } = ends.current;
    if (band.current)
      band.current.style.transform = `translate3d(${(a * 100).toFixed(3)}%, 0, 0) scaleX(${Math.max(0, b - a).toFixed(4)})`;
  };
  const sa = useSpring(share(value[0]), SPRINGS.follow, (x) => {
    ends.current.a = x;
    draw();
  });
  const sb = useSpring(share(value[1]), SPRINGS.follow, (x) => {
    ends.current.b = x;
    draw();
  });
  const [a, b] = [share(value[0]), share(value[1])];
  React.useEffect(() => {
    sa.to(a);
    sb.to(b);
  }, [a, b, sa, sb]);
  const most = Math.max(1, ...(counts ?? []));
  const steps = Math.round((max - min) / step);
  return (
    <div
      data-slot="range-faders"
      data-feel=""
      className={cn(housing, "w-full max-w-md", disabled && "opacity-50", className)}
    >
      <div className="flex items-baseline justify-between gap-4">
        <span className="text-sm font-bold">{label}</span>
        <span aria-hidden className="text-sm font-extrabold tabular-nums">
          {format(value[0])} to {format(value[1])}
        </span>
      </div>
      <Slider.Root
        value={value}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        thumbCollisionBehavior="push"
        thumbAlignment="edge"
        aria-label={label}
        onValueChange={(next, { activeThumbIndex }) => {
          const pair: Pair = [next[0] ?? min, next[1] ?? max];
          if (pair[0] === value[0] && pair[1] === value[1]) return;
          const moved = pair[activeThumbIndex] ?? pair[0];
          setHeld(activeThumbIndex);
          set(pair);
          play(pair[0] === pair[1] ? "stop" : "notch", { at: share(moved), loud: 0.85 });
        }}
        onValueCommitted={() => setHeld(-1)}
        className={cn(
          plate,
          "mt-2 overflow-x-clip rounded-[max(4px,min(var(--r-control)*1.2,14px))] px-3 pt-3 pb-2.5",
        )}
      >
        {counts && (
          <span
            aria-hidden
            className="flex h-12 items-end gap-px"
            style={{ paddingInline: CAP / 2 - 4 }}
          >
            {counts.map((n, i) => {
              const v = min + i * step;
              return (
                <span
                  // oxlint-disable-next-line react/no-array-index-key
                  key={i}
                  className={cn(
                    "flex-1 rounded-t-[2px] bg-foreground transition-opacity duration-(--m-fast) motion-reduce:transition-none",
                    v >= value[0] && v <= value[1] ? "opacity-80" : "opacity-20",
                  )}
                  style={{ height: `${Math.max(4, (n / most) * 100)}%` }}
                />
              );
            })}
          </span>
        )}
        <Slider.Control className="relative flex h-14 cursor-pointer touch-none items-center select-none">
          <span
            aria-hidden
            className={cn(slot, "absolute inset-x-0 top-1/2 h-3 -translate-y-1/2 rounded-full")}
          />
          <span
            aria-hidden
            className="absolute top-1/2 h-[5px] -translate-y-1/2"
            style={{ insetInline: CAP / 2 }}
          >
            <span
              ref={band}
              className={cn(TONE[tone], "absolute inset-0 origin-left bg-(--cap)")}
            />
          </span>
          <Slider.Track className="relative h-11 w-full">
            {[0, 1].map((i) => (
              <Slider.Thumb
                key={i}
                index={i}
                aria-label={`${label}, ${names[i]?.toLowerCase()}`}
                getAriaValueText={(_, v) => format(v)}
                className="z-1 h-11 cursor-grab rounded-[max(3px,min(var(--r-control)*0.9,9px))] active:cursor-grabbing has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-ring"
                style={{ width: CAP }}
              />
            ))}
            <span aria-hidden className="pointer-events-none absolute inset-0">
              <Cap share={a} down={held === 0} tone={tone} />
              <Cap share={b} down={held === 1} tone={tone} />
            </span>
          </Slider.Track>
        </Slider.Control>
        {steps <= 24 && (
          <span
            aria-hidden
            className="flex justify-between *:h-1.5 *:w-[2px] *:rounded-full *:bg-(--line)"
            style={{ paddingInline: CAP / 2 - 1 }}
          >
            {Array.from({ length: steps + 1 }, (_, i) => (
              // oxlint-disable-next-line react/no-array-index-key
              <span key={i} />
            ))}
          </span>
        )}
      </Slider.Root>
    </div>
  );
}
