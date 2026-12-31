"use client";
import { IconMinus, IconPlus } from "@tabler/icons-react";
import { cn } from "cn";
import * as React from "react";
import { SPRINGS, useSpring } from "@/registry/paradise/lib/spring";
import { PushButton, type Tone } from "@/registry/paradise/ui/push-button";

/** Where the next turn ends: the nearest place that shows the digit, in the way the number goes. */
export function nextTurn(at: number, digit: number, up: boolean) {
  const from = Math.round(at);
  const now = ((from % 10) + 10) % 10;
  const way = (digit - now + 10) % 10;
  return from + (up ? way : way && way - 10);
}
/** One wheel of a counter, 0 to 9 round and round. */
function Wheel({ digit, up }: { digit: number; up: boolean }) {
  const strip = React.useRef<HTMLSpanElement>(null);
  const spring = useSpring(digit, SPRINGS.roll, (at) => {
    for (const [i, el] of [...(strip.current?.children ?? [])].entries()) {
      // Each number at its shortest way from the middle, so the wheel has no end.
      const off = ((((i - at) % 10) + 15) % 10) - 5;
      const s = (el as HTMLElement).style;
      s.transform = `translate3d(0, ${(off * 100).toFixed(2)}%, 0)`;
      s.opacity = Math.abs(off) < 1.2 ? "1" : "0";
    }
  });
  const shown = React.useRef(digit);
  React.useEffect(() => {
    if (shown.current === digit) return;
    shown.current = digit;
    spring.to(nextTurn(spring.target, digit, up));
  }, [digit, up, spring]);
  return (
    <span ref={strip} className="relative block h-full w-7 overflow-hidden border-r-2 border-[#241d3d] last:border-r-0">
      {Array.from({ length: 10 }, (_, i) => (
        // oxlint-disable-next-line react/no-array-index-key
        <span key={i} className="absolute inset-0 flex items-center justify-center">
          {i}
        </span>
      ))}
    </span>
  );
}
/** A counter like the one on a water meter. Hold a button and it runs, faster the longer it is held. */
export function RollStepper({
  label,
  value: given,
  defaultValue = 1,
  onValueChange,
  min = 0,
  max = 999,
  tone = "navy",
  className,
}: {
  label: string;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  tone?: Tone;
  className?: string;
}) {
  const [own, setOwn] = React.useState(defaultValue);
  const value = given ?? own;
  const latest = React.useRef(value);
  React.useLayoutEffect(() => {
    latest.current = value;
  });
  const [up, setUp] = React.useState(true);
  const set = (to: number) => {
    const next = Math.max(min, Math.min(max, to));
    if (next === latest.current) return;
    setUp(next > latest.current);
    latest.current = next;
    setOwn(next);
    onValueChange?.(next);
  };
  const timer = React.useRef(0);
  const ran = React.useRef(false);
  const stop = () => clearTimeout(timer.current);
  React.useEffect(() => stop, []);
  const run = (by: number) => {
    ran.current = false;
    let wait = 380;
    const go = () => {
      ran.current = true;
      set(latest.current + by);
      wait = Math.max(45, wait * 0.8);
      timer.current = window.setTimeout(go, wait);
    };
    stop();
    timer.current = window.setTimeout(go, wait);
  };
  const button = (by: number, name: string, icon: React.ReactNode, off: boolean) => (
    <span onPointerDown={() => run(by)} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop}>
      <PushButton square tone={tone} aria-label={name} tabIndex={-1} disabled={off} onClick={() => {
          if (!ran.current) set(value + by);
        }}>
        {icon}
      </PushButton>
    </span>
  );
  const digits = String(value).padStart(String(max).length, "0");
  return (
    <div data-slot="roll-stepper" className={cn("inline-flex items-center gap-2.5", className)}>
      {button(-1, `Less ${label}`, <IconMinus stroke={3.4} />, value <= min)}
      <span
        role="spinbutton"
        tabIndex={0}
        aria-label={label}
        aria-valuenow={value}
        aria-valuemin={min}
        aria-valuemax={max}
        onKeyDown={(e) => {
          const to = { ArrowUp: value + 1, ArrowRight: value + 1, ArrowDown: value - 1, ArrowLeft: value - 1, PageUp: value + 10, PageDown: value - 10, Home: min, End: max }[e.key];
          if (to === undefined) return;
          e.preventDefault();
          set(to);
        }}
        className="relative rounded-[13px] bg-[#9aa0a8] p-[5px] pb-[8px] shadow-[inset_0_2px_0_#c3c7cc,inset_0_-3px_0_#7d7a92,0_4px_0_#2c1e5230] outline-none focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ring"
      >
        <span aria-hidden className="relative flex h-10 overflow-hidden rounded-[8px] bg-[#fbf6ec] text-2xl leading-none font-extrabold text-[#15181e] tabular-nums">
          {digits.split("").map((d, i) => (
            <Wheel key={digits.length - i} digit={Number(d)} up={up} />
          ))}
          {/* The wheel turns away at the top and at the bottom: two steps of shade, not a blur. */}
          <span className="absolute inset-x-0 top-0 h-[8px] bg-[#2c1e52]/28" />
          <span className="absolute inset-x-0 top-[8px] h-[4px] bg-[#2c1e52]/10" />
          <span className="absolute inset-x-0 bottom-0 h-[6px] bg-[#2c1e52]/18" />
        </span>
      </span>
      {button(1, `More ${label}`, <IconPlus stroke={3.4} />, value >= max)}
    </div>
  );
}
