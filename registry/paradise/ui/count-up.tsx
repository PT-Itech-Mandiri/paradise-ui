"use client";
import { cn } from "cn";
import * as React from "react";
import { useSeen } from "@/registry/paradise/hooks/use-seen";
import { calm } from "@/registry/paradise/lib/spring";

/**
 * Where the wheel for tens, hundreds and so on stands when the counter shows `value`. Like the wheels of a meter it only goes on
 * while the wheel to its right goes from nine to nought.
 */
export function wheel(value: number, place: number): number {
  const x = Math.abs(value) / 10 ** place;
  if (!place) return x % 10;
  const whole = Math.floor(x + 1e-9);
  const last = 1 / 10 ** place;
  // Only while everything to its right is at its last step.
  const turn = Math.max(0, (x - whole - (1 - last)) / last);
  return (whole % 10) + Math.min(1, turn);
}
/** A number as its signs: digits with the place they have, and what stands between them. */
export function signsOf(value: number, format: Intl.NumberFormat) {
  const parts = format.formatToParts(value);
  const whole = parts.filter((p) => p.type === "integer").reduce((n, p) => n + p.value.length, 0);
  const small = parts.find((p) => p.type === "fraction")?.value.length ?? 0;
  let place = whole + small;
  const signs = parts.flatMap(({ type, value: text }) =>
    type === "integer" || type === "fraction"
      ? Array.from(text, (digit) => ({ digit, place: --place }))
      : [{ digit: text, place: -1 }],
  );
  // What the digits say, without what stands between them: 0.83 of something is 83 %.
  const digits = signs.reduce((n, s) => (s.place < 0 ? n : n * 10 + Number(s.digit)), 0);
  return { signs, small, digits };
}

/**
 * A number on wheels, as on a meter. When it changes every wheel rolls to its new digit, the last one fastest. It starts
 * when it comes into sight. A screen reader hears the number itself, once. With reduced motion it is simply there.
 */
export function CountUp({
  value,
  from = 0,
  locale = "en",
  format,
  seconds = 1.4,
  onEnd,
  className,
  ...props
}: Omit<React.ComponentProps<"span">, "children"> & {
  value: number;
  /** Where it begins the first time. */
  from?: number;
  locale?: string;
  /** As for `Intl.NumberFormat`: decimals, a currency, a unit. */
  format?: Intl.NumberFormatOptions;
  /** How long it rolls. */
  seconds?: number;
  onEnd?: () => void;
}) {
  const root = React.useRef<HTMLSpanElement>(null);
  const seen = useSeen(root, 0.6);
  const style = JSON.stringify(format ?? null);
  const nf = React.useMemo(
    () => new Intl.NumberFormat(locale, format),
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- an object written in the page is new in every draw
    [locale, style],
  );
  const { signs, small, digits } = signsOf(value, nf);
  // How many steps of the last wheel one of the value is.
  const each = value
    ? digits / Math.abs(value)
    : 10 ** small * (nf.resolvedOptions().style === "percent" ? 100 : 1);
  const at = React.useRef(from);
  const wheels = React.useRef(new Map<number, HTMLSpanElement>());
  const end = React.useRef(onEnd);
  React.useLayoutEffect(() => {
    end.current = onEnd;
  });
  const top = Math.max(...signs.map((s) => s.place));
  const paint = React.useCallback(
    (now: number) => {
      at.current = now;
      const steps = now === value ? digits : Math.abs(now) * each;
      for (const [place, e] of wheels.current) {
        e.style.transform = `translate3d(0,${(-wheel(steps, place) * 100) / 11}%,0)`;
        // Noughts before the number are not there yet.
        const early = place > small && steps < 10 ** place * (1 - 1 / 10 ** place);
        (e.parentElement as HTMLElement).style.opacity = early ? "0" : "1";
      }
      for (const e of root.current?.querySelectorAll<HTMLElement>("[data-above]") ?? [])
        e.style.opacity = steps < 10 ** Number(e.dataset.above) ? "0" : "1";
    },
    [small, each, digits, value],
  );
  React.useLayoutEffect(() => {
    if (!seen || calm()) {
      paint(seen ? value : at.current);
      if (seen) end.current?.();
      return;
    }
    const start = at.current;
    if (start === value) return paint(value);
    let frame = 0;
    const began = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - began) / 1000 / seconds));
      // Quick at first, and a long soft end on which the last wheels can be read.
      const eased = 1 - (1 - t) ** 4;
      paint(t < 1 ? start + (value - start) * eased : value);
      if (t < 1) frame = requestAnimationFrame(tick);
      else end.current?.();
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, seen, paint, seconds, top]);
  return (
    <span
      ref={root}
      data-slot="count-up"
      className={cn("relative inline-flex whitespace-pre tabular-nums", className)}
      {...props}
    >
      <span className="sr-only">{nf.format(value)}</span>
      <span aria-hidden className="inline-flex">
        {signs.map(({ digit, place }, i) => {
          if (place < 0) {
            // A comma shows once there is something before it.
            const next = signs.slice(i + 1).find((s) => s.place >= 0)?.place ?? -1;
            const before = signs.slice(0, i).some((s) => s.place >= 0);
            return (
              <span key={`s${i}`} data-above={before && next >= small ? next + 1 : undefined}>
                {digit}
              </span>
            );
          }
          return (
            <span
              key={place}
              className="relative -mx-[0.08em] inline-block h-[1lh] w-[calc(1ch+0.16em)] overflow-hidden mask-[linear-gradient(#0000,#000_12%_88%,#0000)]"
            >
              <span
                ref={(e) => {
                  if (e) wheels.current.set(place, e);
                  else wheels.current.delete(place);
                }}
                className="absolute inset-x-0 top-0 flex flex-col text-center will-change-transform"
              >
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n, k) => (
                  <span key={k} className="h-[1lh]">
                    {n}
                  </span>
                ))}
              </span>
            </span>
          );
        })}
      </span>
    </span>
  );
}
